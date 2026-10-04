import * as cdk from 'aws-cdk-lib';
import * as python from '@aws-cdk/aws-lambda-python-alpha';
import * as s3 from 'aws-cdk-lib/aws-s3';
import * as s3deploy from 'aws-cdk-lib/aws-s3-deployment';
import * as cloudfront from 'aws-cdk-lib/aws-cloudfront';
import * as origins from 'aws-cdk-lib/aws-cloudfront-origins';
import * as cognito from 'aws-cdk-lib/aws-cognito';
import * as iam from 'aws-cdk-lib/aws-iam';
import * as cr from 'aws-cdk-lib/custom-resources';
import { Construct } from 'constructs';
import {
  FRONTEND_BUCKET_NAME,
  FRONTEND_BUCKET_ID,
  FRONTEND_DISTRIBUTION_ID,
  FRONTEND_DEPLOYMENT_ID,
  FRONTEND_DEPLOYMENT_SOURCE,
  CFN_OUTPUT_FRONTEND_URL_ID,
  CFN_OUTPUT_FRONTEND_URL_DESCRIPTION,
  USER_POOL_NAME,
  USER_POOL_ID,
  USER_POOL_FEATURE_PLAN,
  USER_POOL_CLIENT_NAME,
  USER_POOL_CLIENT_ID,
  USER_POOL_CLIENT_ID_TOKEN_VALIDITY,
  USER_POOL_CLIENT_ACCESS_TOKEN_VALIDITY,
  USER_POOL_CLIENT_REFRESH_TOKEN_VALIDITY,
  VERIFY_SERVICE_SETUP_LAMBDA_NAME,
  VERIFY_SERVICE_SETUP_LAMBDA_ID,
  VERIFY_SERVICE_SETUP_LAMBDA_RUNTIME,
  VERIFY_SERVICE_SETUP_LAMBDA_ENTRY,
  VERIFY_SERVICE_SETUP_LAMBDA_HANDLER,
  VERIFY_SERVICE_SETUP_LAMBDA_TIMEOUT,
  VERIFY_SERVICE_SETUP_LAMBDA_MEMORY_SIZE,
  VERIFY_SERVICE_SETUP_LAMBDA_ENV_VAR_KEY_API_SECRETS_ARN,
  VERIFY_SERVICE_PROVIDER_ID,
  VERIFY_SERVICE_ID,
  VERIFY_SERVICE_PROPERTY_FRIENDLY_NAME,
  VERIFY_SERVICE_PROPERTY_CODE_LENGTH,
  VERIFY_SERVICE_PROPERTY_DO_NOT_SHARE_WARNING_ENABLED,
  VERIFY_SERVICE_FRIENDLY_NAME,
  VERIFY_SERVICE_CODE_LENGTH,
  VERIFY_SERVICE_DO_NOT_SHARE_WARNING_ENABLED,
  DEFINE_AUTH_CHALLENGE_LAMBDA_NAME,
  DEFINE_AUTH_CHALLENGE_LAMBDA_ID,
  DEFINE_AUTH_CHALLENGE_LAMBDA_RUNTIME,
  DEFINE_AUTH_CHALLENGE_LAMBDA_ENTRY,
  DEFINE_AUTH_CHALLENGE_LAMBDA_HANDLER,
  DEFINE_AUTH_CHALLENGE_LAMBDA_TIMEOUT,
  DEFINE_AUTH_CHALLENGE_LAMBDA_MEMORY_SIZE,
  CREATE_AUTH_CHALLENGE_LAMBDA_NAME,
  CREATE_AUTH_CHALLENGE_LAMBDA_ID,
  CREATE_AUTH_CHALLENGE_LAMBDA_RUNTIME,
  CREATE_AUTH_CHALLENGE_LAMBDA_ENTRY,
  CREATE_AUTH_CHALLENGE_LAMBDA_HANDLER,
  CREATE_AUTH_CHALLENGE_LAMBDA_TIMEOUT,
  CREATE_AUTH_CHALLENGE_LAMBDA_MEMORY_SIZE,
  VERIFY_AUTH_CHALLENGE_LAMBDA_NAME,
  VERIFY_AUTH_CHALLENGE_LAMBDA_ID,
  VERIFY_AUTH_CHALLENGE_LAMBDA_RUNTIME,
  VERIFY_AUTH_CHALLENGE_LAMBDA_ENTRY,
  VERIFY_AUTH_CHALLENGE_LAMBDA_HANDLER,
  VERIFY_AUTH_CHALLENGE_LAMBDA_TIMEOUT,
  VERIFY_AUTH_CHALLENGE_LAMBDA_MEMORY_SIZE,
  VERIFY_AUTH_CHALLENGE_LAMBDA_ENV_VAR_KEY_API_SECRETS_ARN,
  VERIFY_AUTH_CHALLENGE_LAMBDA_ENV_VAR_KEY_VERIFY_SERVICE_SID,
  METRICS_NAMESPACE,
} from "../config/constants";

export class MathPracsWebAppStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props);

    const apiSecretsArn = cdk.Fn.importValue('MathPracs-ApiSecrets-Arn');

    const frontendBucket = new s3.Bucket(this, FRONTEND_BUCKET_ID, {
      bucketName: `${FRONTEND_BUCKET_NAME}-${this.account}`,
      blockPublicAccess: s3.BlockPublicAccess.BLOCK_ALL,
      encryption: s3.BucketEncryption.S3_MANAGED,
      enforceSSL: true,
      removalPolicy: cdk.RemovalPolicy.RETAIN,
    });

    const frontendDistribution = new cloudfront.Distribution(this, FRONTEND_DISTRIBUTION_ID, {
      defaultBehavior: {
        origin: origins.S3BucketOrigin.withOriginAccessControl(frontendBucket),
        viewerProtocolPolicy: cloudfront.ViewerProtocolPolicy.REDIRECT_TO_HTTPS,
      },
      defaultRootObject: 'index.html',
      errorResponses: [403, 404].map((httpStatus) => ({
        httpStatus,
        responseHttpStatus: 200,
        responsePagePath: '/index.html',
      })),
    });

    new s3deploy.BucketDeployment(this, FRONTEND_DEPLOYMENT_ID, {
      destinationBucket: frontendBucket,
      sources: [s3deploy.Source.asset(FRONTEND_DEPLOYMENT_SOURCE)],
      distribution: frontendDistribution,
      distributionPaths: ['/*'],
    });

    const userPool = new cognito.UserPool(this, USER_POOL_ID, {
      userPoolName: USER_POOL_NAME,
      featurePlan: USER_POOL_FEATURE_PLAN,
      selfSignUpEnabled: false,
      signInAliases: { username: true },
      removalPolicy: cdk.RemovalPolicy.RETAIN,
    });

    userPool.addClient(USER_POOL_CLIENT_ID, {
      userPoolClientName: USER_POOL_CLIENT_NAME,
      generateSecret: true,
      authFlows: { custom: true },
      idTokenValidity: USER_POOL_CLIENT_ID_TOKEN_VALIDITY,
      accessTokenValidity: USER_POOL_CLIENT_ACCESS_TOKEN_VALIDITY,
      refreshTokenValidity: USER_POOL_CLIENT_REFRESH_TOKEN_VALIDITY,
    });

    const verifyServiceSetupLambda = new python.PythonFunction(this, VERIFY_SERVICE_SETUP_LAMBDA_ID, {
      functionName: VERIFY_SERVICE_SETUP_LAMBDA_NAME,
      runtime: VERIFY_SERVICE_SETUP_LAMBDA_RUNTIME,
      entry: VERIFY_SERVICE_SETUP_LAMBDA_ENTRY,
      handler: VERIFY_SERVICE_SETUP_LAMBDA_HANDLER,
      timeout: VERIFY_SERVICE_SETUP_LAMBDA_TIMEOUT,
      memorySize: VERIFY_SERVICE_SETUP_LAMBDA_MEMORY_SIZE,
    });

    verifyServiceSetupLambda.addEnvironment(VERIFY_SERVICE_SETUP_LAMBDA_ENV_VAR_KEY_API_SECRETS_ARN, apiSecretsArn);

    verifyServiceSetupLambda.addToRolePolicy(new iam.PolicyStatement({
      actions: ['secretsmanager:GetSecretValue'],
      resources: [apiSecretsArn]
    }));

    verifyServiceSetupLambda.addToRolePolicy(new iam.PolicyStatement({
      actions: ['cloudwatch:PutMetricData'],
      resources: ['*'],
      conditions: {
        StringEquals: { 'cloudwatch:namespace': METRICS_NAMESPACE }
      }
    }));

    const verifyServiceProvider = new cr.Provider(this, VERIFY_SERVICE_PROVIDER_ID, {
      onEventHandler: verifyServiceSetupLambda,
    });

    const verifyService = new cdk.CustomResource(this, VERIFY_SERVICE_ID, {
      serviceToken: verifyServiceProvider.serviceToken,
      properties: {
        [VERIFY_SERVICE_PROPERTY_FRIENDLY_NAME]: VERIFY_SERVICE_FRIENDLY_NAME,
        [VERIFY_SERVICE_PROPERTY_CODE_LENGTH]: VERIFY_SERVICE_CODE_LENGTH,
        [VERIFY_SERVICE_PROPERTY_DO_NOT_SHARE_WARNING_ENABLED]: VERIFY_SERVICE_DO_NOT_SHARE_WARNING_ENABLED,
      },
    });

    const defineAuthChallengeLambda = new python.PythonFunction(this, DEFINE_AUTH_CHALLENGE_LAMBDA_ID, {
      functionName: DEFINE_AUTH_CHALLENGE_LAMBDA_NAME,
      runtime: DEFINE_AUTH_CHALLENGE_LAMBDA_RUNTIME,
      entry: DEFINE_AUTH_CHALLENGE_LAMBDA_ENTRY,
      handler: DEFINE_AUTH_CHALLENGE_LAMBDA_HANDLER,
      timeout: DEFINE_AUTH_CHALLENGE_LAMBDA_TIMEOUT,
      memorySize: DEFINE_AUTH_CHALLENGE_LAMBDA_MEMORY_SIZE,
    });

    const createAuthChallengeLambda = new python.PythonFunction(this, CREATE_AUTH_CHALLENGE_LAMBDA_ID, {
      functionName: CREATE_AUTH_CHALLENGE_LAMBDA_NAME,
      runtime: CREATE_AUTH_CHALLENGE_LAMBDA_RUNTIME,
      entry: CREATE_AUTH_CHALLENGE_LAMBDA_ENTRY,
      handler: CREATE_AUTH_CHALLENGE_LAMBDA_HANDLER,
      timeout: CREATE_AUTH_CHALLENGE_LAMBDA_TIMEOUT,
      memorySize: CREATE_AUTH_CHALLENGE_LAMBDA_MEMORY_SIZE,
    });

    const verifyAuthChallengeLambda = new python.PythonFunction(this, VERIFY_AUTH_CHALLENGE_LAMBDA_ID, {
      functionName: VERIFY_AUTH_CHALLENGE_LAMBDA_NAME,
      runtime: VERIFY_AUTH_CHALLENGE_LAMBDA_RUNTIME,
      entry: VERIFY_AUTH_CHALLENGE_LAMBDA_ENTRY,
      handler: VERIFY_AUTH_CHALLENGE_LAMBDA_HANDLER,
      timeout: VERIFY_AUTH_CHALLENGE_LAMBDA_TIMEOUT,
      memorySize: VERIFY_AUTH_CHALLENGE_LAMBDA_MEMORY_SIZE,
    });

    verifyAuthChallengeLambda.addEnvironment(VERIFY_AUTH_CHALLENGE_LAMBDA_ENV_VAR_KEY_API_SECRETS_ARN, apiSecretsArn);
    verifyAuthChallengeLambda.addEnvironment(VERIFY_AUTH_CHALLENGE_LAMBDA_ENV_VAR_KEY_VERIFY_SERVICE_SID, verifyService.ref);

    verifyAuthChallengeLambda.addToRolePolicy(new iam.PolicyStatement({
      actions: ['secretsmanager:GetSecretValue'],
      resources: [apiSecretsArn]
    }));

    defineAuthChallengeLambda.addToRolePolicy(new iam.PolicyStatement({
      actions: ['cloudwatch:PutMetricData'],
      resources: ['*'],
      conditions: {
        StringEquals: { 'cloudwatch:namespace': METRICS_NAMESPACE }
      }
    }));

    createAuthChallengeLambda.addToRolePolicy(new iam.PolicyStatement({
      actions: ['cloudwatch:PutMetricData'],
      resources: ['*'],
      conditions: {
        StringEquals: { 'cloudwatch:namespace': METRICS_NAMESPACE }
      }
    }));

    verifyAuthChallengeLambda.addToRolePolicy(new iam.PolicyStatement({
      actions: ['cloudwatch:PutMetricData'],
      resources: ['*'],
      conditions: {
        StringEquals: { 'cloudwatch:namespace': METRICS_NAMESPACE }
      }
    }));

    userPool.addTrigger(cognito.UserPoolOperation.DEFINE_AUTH_CHALLENGE, defineAuthChallengeLambda);
    userPool.addTrigger(cognito.UserPoolOperation.CREATE_AUTH_CHALLENGE, createAuthChallengeLambda);
    userPool.addTrigger(cognito.UserPoolOperation.VERIFY_AUTH_CHALLENGE_RESPONSE, verifyAuthChallengeLambda);

    new cdk.CfnOutput(this, CFN_OUTPUT_FRONTEND_URL_ID, {
      value: `https://${frontendDistribution.distributionDomainName}`,
      description: CFN_OUTPUT_FRONTEND_URL_DESCRIPTION
    });
  }
}
