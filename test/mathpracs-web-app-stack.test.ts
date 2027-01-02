import * as fs from 'fs';
import * as path from 'path';
import * as cdk from 'aws-cdk-lib';
import { Match, Template } from 'aws-cdk-lib/assertions';
import { MathPracsWebAppStack } from '../lib/mathpracs-web-app-stack';

const BETA_ACCOUNT = '655383751455';
const STUDENTS_API_FUNCTION_NAME = 'mathpracs-web-app-students-api';
const CANCEL_SESSION_FUNCTION_NAME = 'mathpracs-web-app-cancel-session';
const WEB_APP_BACKEND_DIR = path.join(__dirname, '..', '..', 'MathPracsWebApp', 'backend');
const EMIT_METRIC_CALL = /emit_metric\("([A-Za-z]+)", "([A-Za-z]+)"\)/g;

const app = new cdk.App({ context: { 'aws:cdk:bundling-stacks': [] } });
const stack = new MathPracsWebAppStack(app, 'TestStack', { env: { account: BETA_ACCOUNT, region: 'us-east-1' }, webAppEnabled: true });
const template = Template.fromStack(stack);

const disabledApp = new cdk.App({ context: { 'aws:cdk:bundling-stacks': [] } });
const disabledStack = new MathPracsWebAppStack(disabledApp, 'TestStack', { env: { account: BETA_ACCOUNT, region: 'us-east-1' }, webAppEnabled: false });
const disabledTemplate = Template.fromStack(disabledStack);

function findFunctionLogicalId(functionName: string): string {
  const functions = template.findResources('AWS::Lambda::Function', {
    Properties: { FunctionName: functionName },
  });
  const logicalIds = Object.keys(functions);
  expect(logicalIds).toHaveLength(1);
  return logicalIds[0];
}

function findSecretLogicalId(secretName: string): string {
  const secrets = template.findResources('AWS::SecretsManager::Secret', {
    Properties: { Name: secretName },
  });
  const logicalIds = Object.keys(secrets);
  expect(logicalIds).toHaveLength(1);
  return logicalIds[0];
}

function findPolicyStatements(functionName: string): { Action: string | string[]; Resource: unknown }[] {
  const lambdaFunction = template.toJSON().Resources[findFunctionLogicalId(functionName)];
  const roleLogicalId = lambdaFunction.Properties.Role['Fn::GetAtt'][0];
  const policies = template.findResources('AWS::IAM::Policy', {
    Properties: { Roles: [{ Ref: roleLogicalId }] },
  });
  return Object.values(policies).flatMap((policy: any) => policy.Properties.PolicyDocument.Statement);
}

function findStudentsApiPolicyStatements(): { Action: string | string[]; Resource: unknown }[] {
  return findPolicyStatements(STUDENTS_API_FUNCTION_NAME);
}

function findCancelSessionPolicyStatements(): { Action: string | string[]; Resource: unknown }[] {
  return findPolicyStatements(CANCEL_SESSION_FUNCTION_NAME);
}

test('creates the students API Lambda with its table and index settings', () => {
  template.hasResourceProperties('AWS::Lambda::Function', {
    FunctionName: STUDENTS_API_FUNCTION_NAME,
    Runtime: 'python3.10',
    ReservedConcurrentExecutions: 10,
    Environment: {
      Variables: Match.objectLike({
        STUDENTS_METADATA_TABLE_NAME: Match.anyValue(),
        STUDENTS_TABLE_NAME: Match.anyValue(),
        SESSIONS_TABLE_NAME: Match.anyValue(),
        SESSIONS_SUMMARY_UTC_START_INDEX_NAME: 'summary-utcStart-index',
      }),
    },
  });
});

test('warms the students API Lambda up every minute', () => {
  template.hasResourceProperties('AWS::Events::Rule', {
    Name: 'mathpracs-web-app-students-api-warmup-schedule',
    ScheduleExpression: 'rate(1 minute)',
    Targets: [Match.objectLike({ Input: JSON.stringify({ warmup: true }) })],
  });
});

test('protects both student data routes with the Cognito authorizer', () => {
  template.hasResourceProperties('AWS::ApiGateway::Authorizer', {
    Name: 'mathpracs-web-app-cognito-authorizer',
    Type: 'COGNITO_USER_POOLS',
  });

  const protectedGetMethods = template.findResources('AWS::ApiGateway::Method', {
    Properties: { HttpMethod: 'GET', AuthorizationType: 'COGNITO_USER_POOLS' },
  });
  expect(Object.keys(protectedGetMethods)).toHaveLength(4);

  const unprotectedGetMethods = template.findResources('AWS::ApiGateway::Method', {
    Properties: { HttpMethod: 'GET', AuthorizationType: 'NONE' },
  });
  expect(Object.keys(unprotectedGetMethods)).toHaveLength(0);
});

test('gives the students API Lambda only the read permissions it needs', () => {
  const statements = findStudentsApiPolicyStatements();
  const actions = statements.flatMap((statement) => ([] as string[]).concat(statement.Action)).sort();

  expect(actions).toEqual(['cloudwatch:PutMetricData', 'dynamodb:GetItem', 'dynamodb:GetItem', 'dynamodb:Query', 'dynamodb:Query', 'dynamodb:Query', 'dynamodb:Scan', 'ssm:GetParameter']);

  const parameterResources = statements.filter((statement) => statement.Action === 'ssm:GetParameter').map((statement) => JSON.stringify(statement.Resource));
  expect(parameterResources).toHaveLength(1);
  expect(parameterResources[0]).toContain(':parameter/mathpracs/payment-doc-url/*');

  const queryResources = statements.filter((statement) => statement.Action === 'dynamodb:Query').map((statement) => JSON.stringify(statement.Resource));
  expect(queryResources.some((resource) => resource.includes('/index/summary-utcStart-index'))).toBe(true);
  expect(queryResources.some((resource) => resource.includes('MathPracs-TransactionsTable-Arn') && !resource.includes('/index/'))).toBe(true);
});

test('has no CORS settings, since the browser only calls the API on its own site', () => {
  template.resourceCountIs('AWS::ApiGateway::GatewayResponse', 0);
  const methods = template.findResources('AWS::ApiGateway::Method', { Properties: { HttpMethod: 'OPTIONS' } });
  expect(Object.keys(methods)).toEqual([]);
});

function findEmittedMetricsByLambda(): Record<string, Set<string>> {
  const metricsByLambda: Record<string, Set<string>> = {};
  for (const lambdaDir of fs.readdirSync(WEB_APP_BACKEND_DIR)) {
    const handlerFile = path.join(WEB_APP_BACKEND_DIR, lambdaDir, 'handler', 'lambda_function.py');
    if (!fs.existsSync(handlerFile)) {
      continue;
    }
    const metrics = [...fs.readFileSync(handlerFile, 'utf8').matchAll(EMIT_METRIC_CALL)].map((match) => `${match[1]}/${match[2]}`);
    if (metrics.length > 0) {
      metricsByLambda[`mathpracs-web-app-${lambdaDir.replace(/_/g, '-')}`] = new Set(metrics);
    }
  }
  return metricsByLambda;
}

test('has one alarm per Lambda that reports failures, named after it', () => {
  const lambdaNames = Object.keys(findEmittedMetricsByLambda()).sort();
  expect(lambdaNames.length).toBeGreaterThan(0);

  const failureAlarms = Object.values(template.findResources('AWS::CloudWatch::Alarm', { Properties: { Namespace: 'MathPracs/WebApp', MetricName: 'Failures' } }));
  expect(failureAlarms.map((alarm: any) => alarm.Properties.AlarmName).sort()).toEqual(lambdaNames);
  failureAlarms.forEach((alarm: any) => {
    expect(alarm.Properties.Dimensions).toEqual([{ Name: 'FunctionName', Value: alarm.Properties.AlarmName }]);
    expect(alarm.Properties.Threshold).toBe(1);
    expect(alarm.Properties.AlarmActions).toHaveLength(1);
    findFunctionLogicalId(alarm.Properties.AlarmName);
  });
});

test('has an alarm for every login security metric, since those do not count as failures', () => {
  const securityMetrics = new Set(Object.values(findEmittedMetricsByLambda()).flatMap((metrics) => [...metrics]).filter((metric) => metric.startsWith('LoginSecurity/')));
  expect(securityMetrics.size).toBeGreaterThan(0);

  const alarmedMetrics = Object.values(template.findResources('AWS::CloudWatch::Alarm', { Properties: { MetricName: 'LoginSecurity' } })).map((alarm: any) => `LoginSecurity/${alarm.Properties.Dimensions[0].Value}`);
  expect(alarmedMetrics.sort()).toEqual([...securityMetrics].sort());
});

test('alarms on a spike of failed Turnstile checks rather than every one', () => {
  template.hasResourceProperties('AWS::CloudWatch::Alarm', {
    AlarmName: 'mathpracs-web-app-turnstile-rejected-spike',
    MetricName: 'LoginSecurity',
    Dimensions: [{ Name: 'Reason', Value: 'TurnstileRejected' }],
    Period: 3600,
    Threshold: 20,
    ComparisonOperator: 'GreaterThanThreshold',
  });
});

test('keeps every web app Lambda log for 6 months', () => {
  const functionNames = Object.values(template.findResources('AWS::Lambda::Function'))
    .map((lambdaFunction: any) => lambdaFunction.Properties.FunctionName)
    .filter((functionName: unknown) => typeof functionName === 'string' && functionName.startsWith('mathpracs-web-app-'));
  expect(functionNames).toHaveLength(9);

  const retentions = template.findResources('Custom::LogRetention', { Properties: { RetentionInDays: 180 } });
  expect(Object.keys(retentions)).toHaveLength(9);
});

test('lets the students API Lambda read only the tutor ID and name from TutorsV2', () => {
  const tutorStatement: any = findStudentsApiPolicyStatements().find((statement: any) => JSON.stringify(statement.Resource).includes('MathPracs-TutorsV2Table-Arn'));

  expect(tutorStatement.Action).toBe('dynamodb:GetItem');
  expect(tutorStatement.Condition).toEqual({
    'ForAllValues:StringEquals': { 'dynamodb:Attributes': ['tutorId', 'tutorName'] },
    StringEqualsIfExists: { 'dynamodb:Select': 'SPECIFIC_ATTRIBUTES' },
  });
});

test('lets the students API query only the transaction fields it needs, never who collected a payment or the note', () => {
  const transactionsStatement: any = findStudentsApiPolicyStatements().find((statement: any) => JSON.stringify(statement.Resource).includes('MathPracs-TransactionsTable-Arn'));

  expect(transactionsStatement.Action).toBe('dynamodb:Query');
  expect(transactionsStatement.Condition).toEqual({
    'ForAllValues:StringEquals': { 'dynamodb:Attributes': ['studentName', 'transactionKey', 'transactionType', 'amount', 'timestamp', 'reason'] },
    StringEqualsIfExists: { 'dynamodb:Select': 'SPECIFIC_ATTRIBUTES' },
  });
});

test('serves the frontend on its stage domain with a DNS-validated certificate, redirects other addresses to it and serves app pages from index.html', () => {
  template.hasResourceProperties('AWS::CertificateManager::Certificate', {
    DomainName: 'beta.app.mathpracs.com',
    ValidationMethod: 'DNS',
  });

  template.hasResourceProperties('AWS::CloudFront::Distribution', {
    DistributionConfig: Match.objectLike({
      Aliases: ['beta.app.mathpracs.com'],
      ViewerCertificate: Match.objectLike({ SslSupportMethod: 'sni-only' }),
      DefaultCacheBehavior: Match.objectLike({
        FunctionAssociations: Match.arrayWith([Match.objectLike({ EventType: 'viewer-request' })]),
      }),
    }),
  });

  const requestFunctions = template.findResources('AWS::CloudFront::Function', {
    Properties: { Name: 'mathpracs-web-app-frontend-request' },
  });
  const requestCode = (Object.values(requestFunctions)[0] as any).Properties.FunctionCode;
  expect(requestCode).toContain("request.headers.host.value !== 'beta.app.mathpracs.com'");
  expect(requestCode).toContain("'https://beta.app.mathpracs.com' + request.uri");
  expect(requestCode).toContain("request.uri = '/index.html'");
});

test('lets the API accept only requests carrying CloudFront\'s secret header', () => {
  const secrets = template.findResources('AWS::SecretsManager::Secret', { Properties: { Name: 'mathpracs-web-app-origin-verify' } });
  const secretLogicalId = Object.keys(secrets)[0];
  expect(secretLogicalId).toBeDefined();

  const webAcls = template.findResources('AWS::WAFv2::WebACL', { Properties: { Name: 'mathpracs-web-app-api-web-acl' } });
  const apiWebAcl = (Object.values(webAcls)[0] as any).Properties;
  expect(apiWebAcl.Scope).toBe('REGIONAL');
  expect(apiWebAcl.DefaultAction).toEqual({ Block: {} });
  expect(apiWebAcl.Rules).toHaveLength(1);
  expect((Object.values(webAcls)[0] as any).DependsOn).toEqual(expect.arrayContaining([expect.stringMatching(/^FrontendDistribution/)]));
  const byteMatch = apiWebAcl.Rules[0].Statement.ByteMatchStatement;
  expect(apiWebAcl.Rules[0].Action).toEqual({ Allow: {} });
  expect(byteMatch.FieldToMatch).toEqual({ SingleHeader: { Name: 'x-origin-verify' } });
  expect(byteMatch.PositionalConstraint).toBe('EXACTLY');
  expect(JSON.stringify(byteMatch.SearchString)).toContain(secretLogicalId);

  const distributions = template.findResources('AWS::CloudFront::Distribution');
  const origins = (Object.values(distributions)[0] as any).Properties.DistributionConfig.Origins;
  const apiOrigin = origins.find((origin: any) => origin.OriginCustomHeaders);
  expect(apiOrigin.OriginCustomHeaders[0].HeaderName).toBe('x-origin-verify');
  expect(JSON.stringify(apiOrigin.OriginCustomHeaders[0].HeaderValue)).toContain(secretLogicalId);

  const lambdas = template.findResources('AWS::Lambda::Function', {
    Properties: { Environment: { Variables: Match.objectLike({ ALLOWED_ORIGIN: Match.anyValue() }) } },
  });
  expect(Object.keys(lambdas)).toEqual([]);
});

test('serves the API under /api without caching and turns the ID token cookie into the Authorization header', () => {
  const distributions = template.findResources('AWS::CloudFront::Distribution');
  const config = (Object.values(distributions)[0] as any).Properties.DistributionConfig;
  const apiBehavior = config.CacheBehaviors.find((behavior: any) => behavior.PathPattern === '/api/*');
  expect(apiBehavior).toBeDefined();
  expect(apiBehavior.ViewerProtocolPolicy).toBe('https-only');
  expect(apiBehavior.CachePolicyId).toBe('4135ea2d-6df8-44a3-9df3-4b5a84be39ad');
  expect(apiBehavior.OriginRequestPolicyId).toBe('b689b0a8-53d0-40ab-baf2-68738e2966ac');
  expect(apiBehavior.FunctionAssociations).toContainEqual(
    { EventType: 'viewer-request', FunctionARN: { 'Fn::GetAtt': [expect.stringMatching(/^FrontendApiRequestFunction/), 'FunctionARN'] } },
  );

  const apiFunctions = template.findResources('AWS::CloudFront::Function', {
    Properties: { Name: 'mathpracs-web-app-frontend-api-request' },
  });
  const apiFunctionCode = (Object.values(apiFunctions)[0] as any).Properties.FunctionCode;
  expect(apiFunctionCode).toContain('request.uri = request.uri.substring(4)');
  expect(apiFunctionCode).toContain("request.cookies['__Host-id_token']");
  expect(apiFunctionCode).toContain('delete request.headers.authorization');
});

test('protects the CloudFront distribution with WAF, rate limiting only /api requests per visitor IP', () => {
  template.hasResourceProperties('AWS::WAFv2::WebACL', {
    Name: 'mathpracs-web-app-frontend-web-acl',
    Scope: 'CLOUDFRONT',
    Rules: Match.arrayWith([
      Match.objectLike({
        Name: 'mathpracs-web-app-frontend-api-ip-rate-limit',
        Action: { Block: {} },
        Statement: {
          RateBasedStatement: Match.objectLike({
            AggregateKeyType: 'IP',
            Limit: 50,
            ScopeDownStatement: {
              ByteMatchStatement: Match.objectLike({
                PositionalConstraint: 'STARTS_WITH',
                SearchString: '/api/',
                TextTransformations: [{ Priority: 0, Type: 'URL_DECODE' }, { Priority: 1, Type: 'NORMALIZE_PATH' }],
              }),
            },
          }),
        },
      }),
      Match.objectLike({ Name: 'mathpracs-web-app-frontend-ip-reputation' }),
      Match.objectLike({ Name: 'mathpracs-web-app-frontend-common-rule-set' }),
      Match.objectLike({ Name: 'mathpracs-web-app-frontend-known-bad-inputs' }),
    ]),
  });

  const distributions = template.findResources('AWS::CloudFront::Distribution');
  const config = (Object.values(distributions)[0] as any).Properties.DistributionConfig;
  expect(config.WebACLId).toBeDefined();
});

test('turns the site off, refuses every API request and removes only the API firewall when the web app is disabled', () => {
  disabledTemplate.resourceCountIs('AWS::WAFv2::WebACL', 1);
  disabledTemplate.resourceCountIs('AWS::WAFv2::WebACLAssociation', 0);

  const distributions = disabledTemplate.findResources('AWS::CloudFront::Distribution');
  const config = (Object.values(distributions)[0] as any).Properties.DistributionConfig;
  expect(config.Enabled).toBe(false);
  expect(config.WebACLId).toBeDefined();

  disabledTemplate.hasResourceProperties('AWS::ApiGateway::Stage', {
    MethodSettings: [Match.objectLike({ HttpMethod: '*', ResourcePath: '/*', ThrottlingRateLimit: 0, ThrottlingBurstLimit: 0 })],
  });
});

test('keeps every other resource when the web app is disabled', () => {
  const enabledResources = template.toJSON().Resources;
  const disabledResources = disabledTemplate.toJSON().Resources;
  const removedTypes = Object.keys(enabledResources).filter((logicalId) => !disabledResources[logicalId]).map((logicalId) => enabledResources[logicalId].Type);
  const addedLogicalIds = Object.keys(disabledResources).filter((logicalId) => !enabledResources[logicalId]);

  expect(removedTypes.sort()).toEqual(['AWS::WAFv2::WebACL', 'AWS::WAFv2::WebACLAssociation']);
  expect(addedLogicalIds).toEqual([]);
});

test('joins the Free plan only after the site files and the API firewall are in place, so their failure cannot roll back a site already on the plan', () => {
  const [subscription] = Object.values(template.findResources('AWS::PricingPlanManager::Subscription')) as any[];
  const [associationId] = Object.keys(template.findResources('AWS::WAFv2::WebACLAssociation'));
  const [deploymentId] = Object.keys(template.findResources('Custom::CDKBucketDeployment'));

  expect(subscription.DependsOn).toEqual(expect.arrayContaining([associationId, deploymentId]));
});

test('issues ID tokens that last 5 minutes', () => {
  template.hasResourceProperties('AWS::Cognito::UserPoolClient', {
    IdTokenValidity: 5,
    TokenValidityUnits: Match.objectLike({ IdToken: 'minutes' }),
  });
});

test('never rewrites error responses, so API errors reach the frontend unchanged', () => {
  const distributions = template.findResources('AWS::CloudFront::Distribution');
  const config = (Object.values(distributions)[0] as any).Properties.DistributionConfig;
  expect(config.CustomErrorResponses).toBeUndefined();
});

test('expires login attempt records automatically', () => {
  template.hasResourceProperties('AWS::DynamoDB::Table', {
    TableName: 'mathpracs-web-app-login-attempts',
    TimeToLiveSpecification: { AttributeName: 'expiresAt', Enabled: true },
  });
});

test('rejects API POSTs that are not JSON, so other sites cannot submit forms to the login endpoints', () => {
  const apiFunctions = template.findResources('AWS::CloudFront::Function', {
    Properties: { Name: 'mathpracs-web-app-frontend-api-request' },
  });
  const apiFunctionCode = (Object.values(apiFunctions)[0] as any).Properties.FunctionCode;
  expect(apiFunctionCode).toContain("if (request.method === 'POST')");
  expect(apiFunctionCode).toContain("!== 'application/json'");
  expect(apiFunctionCode).toContain('statusCode: 415');
});

function runResponseFunction(functionName: string, headers: Record<string, { value: string }>): Record<string, { value: string }> {
  const functions = template.findResources('AWS::CloudFront::Function', { Properties: { Name: functionName } });
  const code = (Object.values(functions)[0] as any).Properties.FunctionCode;
  return new Function('event', `${code}; return handler(event);`)({ response: { headers } }).headers;
}

test('adds the security headers on every route, using only AWS managed policies since the Free plan refuses custom ones', () => {
  template.resourceCountIs('AWS::CloudFront::ResponseHeadersPolicy', 0);
  const distributions = template.findResources('AWS::CloudFront::Distribution');
  const config = (Object.values(distributions)[0] as any).Properties.DistributionConfig;
  const apiBehavior = config.CacheBehaviors.find((behavior: any) => behavior.PathPattern === '/api/*');
  for (const [behavior, responseFunction] of [[config.DefaultCacheBehavior, 'FrontendResponseFunction'], [apiBehavior, 'FrontendApiResponseFunction']]) {
    expect(behavior.ResponseHeadersPolicyId).toBe('67f7725c-6f97-4210-82d7-5512b31e9d03');
    expect(behavior.FunctionAssociations).toContainEqual({ EventType: 'viewer-response', FunctionARN: { 'Fn::GetAtt': [expect.stringMatching(new RegExp(`^${responseFunction}`)), 'FunctionARN'] } });
  }

  const pageHeaders = runResponseFunction('mathpracs-web-app-frontend-response', { 'content-type': { value: 'text/html' } });
  expect(pageHeaders['content-type']).toEqual({ value: 'text/html' });
  expect(pageHeaders['content-security-policy'].value).toBe("default-src 'self'; script-src 'self' https://challenges.cloudflare.com; frame-src https://challenges.cloudflare.com; style-src 'self' 'unsafe-inline'; font-src 'self'; img-src 'self' data:; frame-ancestors 'self'; base-uri 'self'; form-action 'self'; object-src 'none'; connect-src 'self'");

  expect(runResponseFunction('mathpracs-web-app-frontend-api-response', { 'cache-control': { value: 'public' } })).toEqual({
    'content-security-policy': { value: "default-src 'none'; frame-ancestors 'none'" },
    'x-frame-options': { value: 'DENY' },
    'referrer-policy': { value: 'no-referrer' },
    'cache-control': { value: 'no-store' },
  });
});

test.each([['on', () => template], ['off', () => disabledTemplate]])('puts the site and its firewall on the CloudFront Free plan, within its 5 rules, when the web app is %s', (_state, findTemplate) => {
  const stackTemplate = findTemplate();
  const [distributionId] = Object.keys(stackTemplate.findResources('AWS::CloudFront::Distribution'));
  const [[webAclId, webAcl]] = Object.entries(stackTemplate.findResources('AWS::WAFv2::WebACL', { Properties: { Scope: 'CLOUDFRONT' } }));
  const subscriptions = Object.values(stackTemplate.findResources('AWS::PricingPlanManager::Subscription'));

  expect(subscriptions).toHaveLength(1);
  const { PlanFamily, PlanTier, ResourceArns } = (subscriptions[0] as any).Properties;
  expect([PlanFamily, PlanTier]).toEqual(['CloudFront', 'FREE']);
  expect(ResourceArns).toHaveLength(2);
  expect(JSON.stringify(ResourceArns[0])).toContain(distributionId);
  expect(ResourceArns[1]).toEqual({ 'Fn::GetAtt': [webAclId, 'Arn'] });
  expect((webAcl as any).Properties.Rules.length).toBeLessThanOrEqual(5);
});

test('keeps session cancellations by student and session, never deleted with the stack', () => {
  template.hasResource('AWS::DynamoDB::Table', {
    Properties: Match.objectLike({
      TableName: 'mathpracs-web-app-session-cancellations',
      KeySchema: [{ AttributeName: 'studentName', KeyType: 'HASH' }, { AttributeName: 'sessionId', KeyType: 'RANGE' }],
      BillingMode: 'PAY_PER_REQUEST',
    }),
    DeletionPolicy: 'Retain',
  });
});

test('lets the students API query only the student and session ID of cancellations', () => {
  const cancellationsStatement: any = findStudentsApiPolicyStatements().find((statement: any) => JSON.stringify(statement.Resource).includes('SessionCancellationsTable'));

  expect(cancellationsStatement.Action).toBe('dynamodb:Query');
  expect(cancellationsStatement.Condition).toEqual({
    'ForAllValues:StringEquals': { 'dynamodb:Attributes': ['studentName', 'sessionId'] },
    StringEqualsIfExists: { 'dynamodb:Select': 'SPECIFIC_ATTRIBUTES' },
  });
});

test('creates the cancel session Lambda, warmed up every minute, behind the Cognito authorizer', () => {
  template.hasResourceProperties('AWS::Lambda::Function', {
    FunctionName: CANCEL_SESSION_FUNCTION_NAME,
    Runtime: 'python3.10',
    Timeout: 29,
    ReservedConcurrentExecutions: 10,
    Environment: {
      Variables: Match.objectLike({
        STUDENTS_METADATA_TABLE_NAME: Match.anyValue(),
        SESSIONS_TABLE_NAME: Match.anyValue(),
        TUTORS_TABLE_NAME: Match.anyValue(),
        TUTORS_METADATA_TABLE_NAME: Match.anyValue(),
        SESSION_CANCELLATIONS_TABLE_NAME: Match.anyValue(),
        SESSIONS_SUMMARY_UTC_START_INDEX_NAME: 'summary-utcStart-index',
        GOOGLE_CREDENTIALS_SECRET_NAME: 'mathpracs-web-app-google-credentials-cdk',
        TWILIO_MESSAGING_CREDENTIALS_SECRET_NAME: 'mathpracs-web-app-twilio-messaging-credentials',
        DISCORD_SECRETS_ARN: Match.anyValue(),
      }),
    },
  });

  template.hasResourceProperties('AWS::Events::Rule', {
    Name: 'mathpracs-web-app-cancel-session-warmup-schedule',
    ScheduleExpression: 'rate(1 minute)',
    Targets: [Match.objectLike({ Input: JSON.stringify({ warmup: true }) })],
  });

  template.hasResourceProperties('AWS::ApiGateway::Resource', { PathPart: '{sessionId}' });
  template.hasResourceProperties('AWS::ApiGateway::Resource', { PathPart: 'cancel' });
  const postMethods = Object.values(template.findResources('AWS::ApiGateway::Method', { Properties: { HttpMethod: 'POST' } }));
  const cancelMethods = postMethods.filter((method: any) => JSON.stringify(method.Properties.Integration).includes('CancelSessionFunction'));
  expect(cancelMethods).toHaveLength(1);
  expect((cancelMethods[0] as any).Properties.AuthorizationType).toBe('COGNITO_USER_POOLS');
});

test('gives the cancel session Lambda only the permissions it needs', () => {
  const statements: any[] = findCancelSessionPolicyStatements();
  const actions = statements.flatMap((statement) => ([] as string[]).concat(statement.Action)).sort();

  expect(actions).toEqual([
    'cloudwatch:PutMetricData',
    'dynamodb:DeleteItem',
    'dynamodb:GetItem',
    'dynamodb:GetItem',
    'dynamodb:GetItem',
    'dynamodb:GetItem',
    'dynamodb:PutItem',
    'dynamodb:Query',
    'dynamodb:Scan',
    'dynamodb:UpdateItem',
    'secretsmanager:DescribeSecret',
    'secretsmanager:DescribeSecret',
    'secretsmanager:GetSecretValue',
    'secretsmanager:GetSecretValue',
    'secretsmanager:GetSecretValue',
  ]);

  const statementFor = (resourceText: string) => statements.filter((statement) => JSON.stringify(statement.Resource).includes(resourceText));

  const studentMetadataStatements = statementFor('MathPracs-StudentsMetadataV2Table-Arn');
  expect(studentMetadataStatements.find((statement) => statement.Action === 'dynamodb:Scan')).toBeDefined();
  expect(studentMetadataStatements.find((statement) => Array.isArray(statement.Action)).Condition).toEqual({
    'ForAllValues:StringEquals': { 'dynamodb:Attributes': ['studentName', 'lateCancellationsUsed'] },
    StringEqualsIfExists: { 'dynamodb:Select': 'SPECIFIC_ATTRIBUTES', 'dynamodb:ReturnValues': ['NONE', 'UPDATED_OLD', 'UPDATED_NEW'] },
  });

  expect(statementFor('MathPracs-SessionsTable-Arn')[0].Resource).toEqual({ 'Fn::Join': ['', [{ 'Fn::ImportValue': 'MathPracs-SessionsTable-Arn' }, '/index/summary-utcStart-index']] });

  expect(statementFor('MathPracs-TutorsV2Table-Arn')[0].Condition).toEqual({
    'ForAllValues:StringEquals': { 'dynamodb:Attributes': ['tutorId', 'tutorName', 'calendarId', 'sessionRemindersDiscordChannelId'] },
    StringEqualsIfExists: { 'dynamodb:Select': 'SPECIFIC_ATTRIBUTES' },
  });

  expect(statementFor('MathPracs-TutorsMetadataV2Table-Arn')[0].Condition).toEqual({
    'ForAllValues:StringEquals': { 'dynamodb:Attributes': ['tutorId', 'tutorTimezone', 'discordUserId'] },
    StringEqualsIfExists: { 'dynamodb:Select': 'SPECIFIC_ATTRIBUTES' },
  });

  expect(statementFor('SessionCancellationsTable')[0].Action).toEqual(['dynamodb:GetItem', 'dynamodb:PutItem', 'dynamodb:DeleteItem']);

  const secretResources = statements.filter((statement) => ([] as string[]).concat(statement.Action).includes('secretsmanager:GetSecretValue')).map((statement) => JSON.stringify(statement.Resource));
  expect(secretResources.some((resource) => resource.includes(findSecretLogicalId('mathpracs-web-app-google-credentials-cdk')))).toBe(true);
  expect(secretResources.some((resource) => resource.includes(findSecretLogicalId('mathpracs-web-app-twilio-messaging-credentials')))).toBe(true);
  expect(secretResources.some((resource) => resource.includes('secret:mathpracs-web-app-twilio-credentials-??????'))).toBe(false);
  expect(secretResources.some((resource) => resource.includes('MathPracs-DiscordCredentials-Arn'))).toBe(true);
});

test('alarms when the cancel session Lambda crashes or times out, since a cancel may have stopped halfway', () => {
  template.hasResourceProperties('AWS::CloudWatch::Alarm', {
    AlarmName: 'mathpracs-web-app-cancel-session-lambda-errors',
    Namespace: 'AWS/Lambda',
    MetricName: 'Errors',
    Dimensions: [{ Name: 'FunctionName', Value: { Ref: Match.stringLikeRegexp('^CancelSessionFunction') } }],
    Period: 60,
    Threshold: 1,
    ComparisonOperator: 'GreaterThanOrEqualToThreshold',
    AlarmActions: [Match.anyValue()],
  });
});

test('creates the Twilio messaging secret with empty values for its keys', () => {
  template.hasResourceProperties('AWS::SecretsManager::Secret', {
    Name: 'mathpracs-web-app-twilio-messaging-credentials',
    GenerateSecretString: {
      SecretStringTemplate: JSON.stringify({ twilioAccountSid: '', twilioApiKeySid: '', twilioApiKeySecret: '', twilioPhoneNumber: '' }),
      GenerateStringKey: 'placeholder',
    },
  });
});

test('creates the Turnstile secret with an empty value for its key and points the send login code Lambda at it', () => {
  template.hasResourceProperties('AWS::SecretsManager::Secret', {
    Name: 'mathpracs-web-app-turnstile-credentials-cdk',
    GenerateSecretString: {
      SecretStringTemplate: JSON.stringify({ turnstileSecretKey: '' }),
      GenerateStringKey: 'placeholder',
    },
  });
  template.hasResourceProperties('AWS::Lambda::Function', {
    Environment: {
      Variables: Match.objectLike({ TURNSTILE_CREDENTIALS_SECRET_NAME: 'mathpracs-web-app-turnstile-credentials-cdk' }),
    },
  });
  template.hasResourceProperties('AWS::IAM::Policy', {
    PolicyName: Match.stringLikeRegexp('^SendLoginCodeFunction'),
    PolicyDocument: {
      Statement: Match.arrayWith([
        Match.objectLike({
          Action: Match.arrayWith(['secretsmanager:GetSecretValue']),
          Resource: { Ref: findSecretLogicalId('mathpracs-web-app-turnstile-credentials-cdk') },
        }),
      ]),
    },
  });
});

test('creates the Google secret with empty values for its keys', () => {
  template.hasResourceProperties('AWS::SecretsManager::Secret', {
    Name: 'mathpracs-web-app-google-credentials-cdk',
    GenerateSecretString: {
      SecretStringTemplate: JSON.stringify({ client_id: '', client_secret: '', refresh_token: '' }),
      GenerateStringKey: 'placeholder',
    },
  });
});
