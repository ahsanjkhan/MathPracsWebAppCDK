import * as cdk from 'aws-cdk-lib';
import * as python from '@aws-cdk/aws-lambda-python-alpha';
import * as s3 from 'aws-cdk-lib/aws-s3';
import * as s3deploy from 'aws-cdk-lib/aws-s3-deployment';
import * as acm from 'aws-cdk-lib/aws-certificatemanager';
import * as cloudfront from 'aws-cdk-lib/aws-cloudfront';
import * as origins from 'aws-cdk-lib/aws-cloudfront-origins';
import * as cognito from 'aws-cdk-lib/aws-cognito';
import * as iam from 'aws-cdk-lib/aws-iam';
import * as cr from 'aws-cdk-lib/custom-resources';
import * as secretsmanager from 'aws-cdk-lib/aws-secretsmanager';
import * as dynamodb from 'aws-cdk-lib/aws-dynamodb';
import * as apigateway from 'aws-cdk-lib/aws-apigateway';
import * as wafv2 from 'aws-cdk-lib/aws-wafv2';
import * as pricingplanmanager from 'aws-cdk-lib/aws-pricingplanmanager';
import * as sns from 'aws-cdk-lib/aws-sns';
import * as sns_subscriptions from 'aws-cdk-lib/aws-sns-subscriptions';
import * as sqs from 'aws-cdk-lib/aws-sqs';
import * as cloudwatch from 'aws-cdk-lib/aws-cloudwatch';
import * as cloudwatch_actions from 'aws-cdk-lib/aws-cloudwatch-actions';
import * as events from 'aws-cdk-lib/aws-events';
import * as targets from 'aws-cdk-lib/aws-events-targets';
import { Construct } from 'constructs';
import {
  FRONTEND_BUCKET_NAME,
  FRONTEND_BUCKET_ID,
  FRONTEND_DISTRIBUTION_ID,
  FRONTEND_DOMAIN_NAMES_BY_ACCOUNT,
  FRONTEND_CERTIFICATE_ID,
  FRONTEND_REQUEST_FUNCTION_ID,
  FRONTEND_REQUEST_FUNCTION_NAME,
  FRONTEND_INDEX_PAGE_PATH,
  FRONTEND_API_PATH_PATTERN,
  FRONTEND_API_PATH_PREFIX,
  FRONTEND_API_REQUEST_FUNCTION_ID,
  FRONTEND_API_REQUEST_FUNCTION_NAME,
  ID_TOKEN_COOKIE_NAME,
  FRONTEND_WEB_ACL_NAME,
  ORIGIN_VERIFY_SECRET_NAME,
  ORIGIN_VERIFY_SECRET_ID,
  ORIGIN_VERIFY_SECRET_LENGTH,
  ORIGIN_VERIFY_HEADER_NAME,
  WEB_APP_API_WEB_ACL_ORIGIN_VERIFY_RULE_NAME,
  WEB_APP_API_WEB_ACL_ORIGIN_VERIFY_RULE_METRIC_NAME,
  FRONTEND_WEB_ACL_ID,
  FRONTEND_WEB_ACL_METRIC_NAME,
  FRONTEND_WEB_ACL_API_IP_RATE_LIMIT_RULE_NAME,
  FRONTEND_WEB_ACL_API_IP_RATE_LIMIT_RULE_METRIC_NAME,
  FRONTEND_WEB_ACL_IP_REPUTATION_RULE_NAME,
  FRONTEND_WEB_ACL_IP_REPUTATION_RULE_METRIC_NAME,
  FRONTEND_WEB_ACL_COMMON_RULE_SET_RULE_NAME,
  FRONTEND_WEB_ACL_COMMON_RULE_SET_RULE_METRIC_NAME,
  FRONTEND_WEB_ACL_KNOWN_BAD_INPUTS_RULE_NAME,
  FRONTEND_WEB_ACL_KNOWN_BAD_INPUTS_RULE_METRIC_NAME,
  FRONTEND_DEPLOYMENT_ID,
  FRONTEND_DEPLOYMENT_SOURCE,
  FRONTEND_CONFIG_FILE_NAME,
  FRONTEND_RESPONSE_FUNCTION_ID,
  FRONTEND_RESPONSE_FUNCTION_NAME,
  FRONTEND_API_RESPONSE_FUNCTION_ID,
  FRONTEND_API_RESPONSE_FUNCTION_NAME,
  FRONTEND_PLAN_SUBSCRIPTION_ID,
  FRONTEND_PLAN_FAMILY,
  FRONTEND_PLAN_TIER,
  API_CONTENT_SECURITY_POLICY,
  API_CACHE_CONTROL,
  API_ALLOWED_POST_CONTENT_TYPE,
  FRONTEND_CONTENT_SECURITY_POLICY_DIRECTIVES,
  CFN_OUTPUT_FRONTEND_URL_ID,
  CFN_OUTPUT_FRONTEND_URL_DESCRIPTION,
  CFN_OUTPUT_FRONTEND_DISTRIBUTION_DOMAIN_NAME_ID,
  CFN_OUTPUT_FRONTEND_DISTRIBUTION_DOMAIN_NAME_DESCRIPTION,
  TWILIO_CREDENTIALS_SECRET_NAME,
  TWILIO_CREDENTIALS_SECRET_ID,
  TWILIO_MESSAGING_CREDENTIALS_SECRET_NAME,
  TWILIO_MESSAGING_CREDENTIALS_SECRET_ID,
  TWILIO_MESSAGING_CREDENTIALS_SECRET_DESCRIPTION,
  TWILIO_MESSAGING_CREDENTIALS_SECRET_PLACEHOLDER,
  TWILIO_MESSAGING_CREDENTIALS_SECRET_KEY_ACCOUNT_SID,
  TWILIO_MESSAGING_CREDENTIALS_SECRET_KEY_API_KEY_SID,
  TWILIO_MESSAGING_CREDENTIALS_SECRET_KEY_API_KEY_SECRET,
  TWILIO_MESSAGING_CREDENTIALS_SECRET_KEY_PHONE_NUMBER,
  LOGIN_ATTEMPTS_TABLE_NAME,
  LOGIN_ATTEMPTS_TABLE_TIME_TO_LIVE_ATTRIBUTE,
  LOGIN_ATTEMPTS_TABLE_ID,
  SEND_LOGIN_CODE_LAMBDA_ENV_VAR_KEY_LOGIN_ATTEMPTS_TABLE_NAME,
  VERIFY_LOGIN_CODE_LAMBDA_ENV_VAR_KEY_LOGIN_ATTEMPTS_TABLE_NAME,
  USER_POOL_NAME,
  USER_POOL_ID,
  USER_POOL_FEATURE_PLAN,
  USER_POOL_CLIENT_NAME,
  USER_POOL_CLIENT_ID,
  USER_POOL_CLIENT_SECRET_ARN_ATTRIBUTE,
  USER_POOL_CLIENT_PUBLISH_SECRETS_IN_SECRETS_MANAGER_PROPERTY,
  USER_POOL_CLIENT_ID_TOKEN_VALIDITY,
  USER_POOL_CLIENT_ACCESS_TOKEN_VALIDITY,
  USER_POOL_CLIENT_REFRESH_TOKEN_VALIDITY,
  VERIFY_SERVICE_SETUP_LAMBDA_NAME,
  VERIFY_SERVICE_SETUP_LAMBDA_ID,
  VERIFY_SERVICE_SETUP_LAMBDA_BUNDLING_ASSET_EXCLUDES,
  VERIFY_SERVICE_SETUP_LAMBDA_RUNTIME,
  VERIFY_SERVICE_SETUP_LAMBDA_ENTRY,
  VERIFY_SERVICE_SETUP_LAMBDA_HANDLER,
  VERIFY_SERVICE_SETUP_LAMBDA_TIMEOUT,
  VERIFY_SERVICE_SETUP_LAMBDA_MEMORY_SIZE,
  VERIFY_SERVICE_SETUP_LAMBDA_ENV_VAR_KEY_TWILIO_CREDENTIALS_SECRET_NAME,
  VERIFY_SERVICE_PROVIDER_ID,
  VERIFY_SERVICE_ID,
  VERIFY_SERVICE_PROPERTY_FRIENDLY_NAME,
  VERIFY_SERVICE_PROPERTY_CODE_LENGTH,
  VERIFY_SERVICE_PROPERTY_DO_NOT_SHARE_WARNING_ENABLED,
  VERIFY_SERVICE_FRIENDLY_NAME,
  VERIFY_SERVICE_CODE_LENGTH,
  VERIFY_SERVICE_DO_NOT_SHARE_WARNING_ENABLED,
  VERIFY_SERVICE_PROPERTY_RATE_LIMIT_UNIQUE_NAME,
  VERIFY_SERVICE_PROPERTY_RATE_LIMIT_DESCRIPTION,
  VERIFY_SERVICE_PROPERTY_RATE_LIMIT_MAX,
  VERIFY_SERVICE_PROPERTY_RATE_LIMIT_INTERVAL_SECONDS,
  VERIFY_SERVICE_RATE_LIMIT_UNIQUE_NAME,
  VERIFY_SERVICE_RATE_LIMIT_DESCRIPTION,
  VERIFY_SERVICE_RATE_LIMIT_MAX,
  VERIFY_SERVICE_RATE_LIMIT_INTERVAL,
  SEND_LOGIN_CODE_LAMBDA_ENV_VAR_KEY_VERIFY_RATE_LIMIT_UNIQUE_NAME,
  AUTH_CHALLENGE_LAMBDA_NAME,
  AUTH_CHALLENGE_LAMBDA_ID,
  AUTH_CHALLENGE_LAMBDA_BUNDLING_ASSET_EXCLUDES,
  AUTH_CHALLENGE_LAMBDA_RUNTIME,
  AUTH_CHALLENGE_LAMBDA_ENTRY,
  AUTH_CHALLENGE_LAMBDA_HANDLER,
  AUTH_CHALLENGE_LAMBDA_TIMEOUT,
  AUTH_CHALLENGE_LAMBDA_MEMORY_SIZE,
  AUTH_CHALLENGE_WARMUP_EVENTBRIDGE_RULE_NAME,
  AUTH_CHALLENGE_WARMUP_EVENTBRIDGE_RULE_ID,
  AUTH_CHALLENGE_WARMUP_EVENTBRIDGE_RULE_DESCRIPTION,
  AUTH_CHALLENGE_WARMUP_EVENTBRIDGE_RULE_RATE,
  AUTH_CHALLENGE_LAMBDA_ENV_VAR_KEY_TWILIO_CREDENTIALS_SECRET_NAME,
  AUTH_CHALLENGE_LAMBDA_ENV_VAR_KEY_VERIFY_SERVICE_SID,
  SEND_LOGIN_CODE_LAMBDA_NAME,
  SEND_LOGIN_CODE_LAMBDA_ID,
  SEND_LOGIN_CODE_LAMBDA_BUNDLING_ASSET_EXCLUDES,
  SEND_LOGIN_CODE_LAMBDA_RUNTIME,
  SEND_LOGIN_CODE_LAMBDA_ENTRY,
  SEND_LOGIN_CODE_LAMBDA_HANDLER,
  SEND_LOGIN_CODE_LAMBDA_TIMEOUT,
  SEND_LOGIN_CODE_LAMBDA_MEMORY_SIZE,
  SEND_LOGIN_CODE_WARMUP_EVENTBRIDGE_RULE_NAME,
  SEND_LOGIN_CODE_WARMUP_EVENTBRIDGE_RULE_ID,
  SEND_LOGIN_CODE_WARMUP_EVENTBRIDGE_RULE_DESCRIPTION,
  SEND_LOGIN_CODE_WARMUP_EVENTBRIDGE_RULE_RATE,
  VERIFY_LOGIN_CODE_LAMBDA_NAME,
  VERIFY_LOGIN_CODE_LAMBDA_ID,
  VERIFY_LOGIN_CODE_LAMBDA_BUNDLING_ASSET_EXCLUDES,
  VERIFY_LOGIN_CODE_LAMBDA_RUNTIME,
  VERIFY_LOGIN_CODE_LAMBDA_ENTRY,
  VERIFY_LOGIN_CODE_LAMBDA_HANDLER,
  VERIFY_LOGIN_CODE_LAMBDA_TIMEOUT,
  VERIFY_LOGIN_CODE_LAMBDA_MEMORY_SIZE,
  VERIFY_LOGIN_CODE_WARMUP_EVENTBRIDGE_RULE_NAME,
  VERIFY_LOGIN_CODE_WARMUP_EVENTBRIDGE_RULE_ID,
  VERIFY_LOGIN_CODE_WARMUP_EVENTBRIDGE_RULE_DESCRIPTION,
  VERIFY_LOGIN_CODE_WARMUP_EVENTBRIDGE_RULE_RATE,
  REFRESH_LOGIN_LAMBDA_NAME,
  REFRESH_LOGIN_LAMBDA_ID,
  REFRESH_LOGIN_LAMBDA_BUNDLING_ASSET_EXCLUDES,
  REFRESH_LOGIN_LAMBDA_RUNTIME,
  REFRESH_LOGIN_LAMBDA_ENTRY,
  REFRESH_LOGIN_LAMBDA_HANDLER,
  REFRESH_LOGIN_LAMBDA_TIMEOUT,
  REFRESH_LOGIN_LAMBDA_MEMORY_SIZE,
  LOGOUT_LAMBDA_NAME,
  LOGOUT_LAMBDA_ID,
  LOGOUT_LAMBDA_BUNDLING_ASSET_EXCLUDES,
  LOGOUT_LAMBDA_RUNTIME,
  LOGOUT_LAMBDA_ENTRY,
  LOGOUT_LAMBDA_HANDLER,
  LOGOUT_LAMBDA_TIMEOUT,
  LOGOUT_LAMBDA_MEMORY_SIZE,
  SEND_LOGIN_CODE_LAMBDA_ENV_VAR_KEY_TWILIO_CREDENTIALS_SECRET_NAME,
  SEND_LOGIN_CODE_LAMBDA_ENV_VAR_KEY_TURNSTILE_CREDENTIALS_SECRET_NAME,
  TURNSTILE_CREDENTIALS_SECRET_NAME,
  TURNSTILE_CREDENTIALS_SECRET_ID,
  TURNSTILE_CREDENTIALS_SECRET_DESCRIPTION,
  TURNSTILE_CREDENTIALS_SECRET_PLACEHOLDER,
  TURNSTILE_CREDENTIALS_SECRET_KEY_SECRET_KEY,
  TURNSTILE_SITE_KEYS_BY_ACCOUNT,
  SEND_LOGIN_CODE_LAMBDA_ENV_VAR_KEY_VERIFY_SERVICE_SID,
  IMPORTED_SEND_LOGIN_CODE_LAMBDA_ENV_VAR_KEY_STUDENTS_METADATA_TABLE_NAME,
  VERIFY_LOGIN_CODE_LAMBDA_ENV_VAR_KEY_USER_POOL_ID,
  VERIFY_LOGIN_CODE_LAMBDA_ENV_VAR_KEY_USER_POOL_CLIENT_ID,
  VERIFY_LOGIN_CODE_LAMBDA_ENV_VAR_KEY_USER_POOL_CLIENT_SECRET_ARN,
  IMPORTED_VERIFY_LOGIN_CODE_LAMBDA_ENV_VAR_KEY_STUDENTS_METADATA_TABLE_NAME,
  REFRESH_LOGIN_LAMBDA_ENV_VAR_KEY_USER_POOL_ID,
  REFRESH_LOGIN_LAMBDA_ENV_VAR_KEY_USER_POOL_CLIENT_ID,
  REFRESH_LOGIN_LAMBDA_ENV_VAR_KEY_USER_POOL_CLIENT_SECRET_ARN,
  LOGOUT_LAMBDA_ENV_VAR_KEY_USER_POOL_CLIENT_ID,
  LOGOUT_LAMBDA_ENV_VAR_KEY_USER_POOL_CLIENT_SECRET_ARN,
  WEB_APP_API_NAME,
  WEB_APP_API_ID,
  WEB_APP_API_DESCRIPTION,
  WEB_APP_API_LOGIN_PATH,
  WEB_APP_API_LOGIN_CODE_PATH,
  WEB_APP_API_LOGIN_VERIFY_PATH,
  WEB_APP_API_LOGIN_REFRESH_PATH,
  WEB_APP_API_LOGOUT_PATH,
  CFN_OUTPUT_API_URL_ID,
  CFN_OUTPUT_API_URL_DESCRIPTION,
  SEND_LOGIN_CODE_LAMBDA_RESERVED_CONCURRENCY,
  VERIFY_LOGIN_CODE_LAMBDA_RESERVED_CONCURRENCY,
  REFRESH_LOGIN_LAMBDA_RESERVED_CONCURRENCY,
  LOGOUT_LAMBDA_RESERVED_CONCURRENCY,
  WEB_APP_API_THROTTLING_RATE_LIMIT,
  WEB_APP_API_THROTTLING_BURST_LIMIT,
  WEB_APP_API_WEB_ACL_NAME,
  WEB_APP_API_WEB_ACL_ID,
  WEB_APP_API_WEB_ACL_ASSOCIATION_ID,
  WEB_APP_API_WEB_ACL_METRIC_NAME,
  WEB_APP_API_WEB_ACL_IP_RATE_LIMIT,
  WEB_APP_API_WEB_ACL_IP_RATE_LIMIT_EVALUATION_WINDOW_SECONDS,
  WEB_APP_API_WEB_ACL_MANAGED_RULE_GROUP_VENDOR_NAME,
  WEB_APP_API_WEB_ACL_IP_REPUTATION_MANAGED_RULE_GROUP_NAME,
  WEB_APP_API_WEB_ACL_COMMON_RULE_SET_MANAGED_RULE_GROUP_NAME,
  WEB_APP_API_WEB_ACL_KNOWN_BAD_INPUTS_MANAGED_RULE_GROUP_NAME,
  ALARM_NOTIFIER_LAMBDA_NAME,
  ALARM_NOTIFIER_LAMBDA_ID,
  ALARM_NOTIFIER_LAMBDA_BUNDLING_ASSET_EXCLUDES,
  ALARM_NOTIFIER_LAMBDA_RUNTIME,
  ALARM_NOTIFIER_LAMBDA_ENTRY,
  ALARM_NOTIFIER_LAMBDA_HANDLER,
  ALARM_NOTIFIER_LAMBDA_TIMEOUT,
  ALARM_NOTIFIER_LAMBDA_MEMORY_SIZE,
  ALARM_NOTIFIER_LAMBDA_ENV_VAR_KEY_DISCORD_SECRETS_ARN,
  ALARM_NOTIFIER_DLQ_NAME,
  ALARM_NOTIFIER_DLQ_ID,
  ALARM_NOTIFIER_DLQ_RETENTION_PERIOD,
  ALARM_SNS_TOPIC_NAME,
  ALARM_SNS_TOPIC_ID,
  ALARM_NUMBER_LOCKED_ID,
  ALARM_NUMBER_LOCKED_NAME,
  ALARM_NUMBER_LOCKED_DESCRIPTION,
  ALARM_NUMBER_LOCKED_PERIOD,
  ALARM_NUMBER_LOCKED_THRESHOLD,
  ALARM_CODE_REJECTED_SPIKE_ID,
  ALARM_CODE_REJECTED_SPIKE_NAME,
  ALARM_CODE_REJECTED_SPIKE_DESCRIPTION,
  ALARM_CODE_REJECTED_SPIKE_PERIOD,
  ALARM_CODE_REJECTED_SPIKE_THRESHOLD,
  METRIC_CATEGORY_LOGIN_SECURITY,
  METRIC_REASON_NUMBER_LOCKED,
  METRIC_REASON_CODE_REJECTED,
  METRIC_REASON_TURNSTILE_REJECTED,
  ALARM_TURNSTILE_REJECTED_SPIKE_ID,
  ALARM_TURNSTILE_REJECTED_SPIKE_NAME,
  ALARM_TURNSTILE_REJECTED_SPIKE_DESCRIPTION,
  ALARM_TURNSTILE_REJECTED_SPIKE_PERIOD,
  ALARM_TURNSTILE_REJECTED_SPIKE_THRESHOLD,
  METRIC_FAILURES,
  ALARM_FAILURES_DESCRIPTION,
  ALARM_FAILURES_PERIOD,
  ALARM_FAILURES_THRESHOLD,
  ALARM_FAILURES_LAMBDA_NAMES,
  WARMUP_EVENT_KEY,
  LAMBDA_LOG_RETENTION,
  STUDENTS_API_LAMBDA_NAME,
  STUDENTS_API_LAMBDA_ID,
  STUDENTS_API_LAMBDA_RUNTIME,
  STUDENTS_API_LAMBDA_ENTRY,
  STUDENTS_API_LAMBDA_HANDLER,
  STUDENTS_API_LAMBDA_TIMEOUT,
  STUDENTS_API_LAMBDA_MEMORY_SIZE,
  STUDENTS_API_LAMBDA_RESERVED_CONCURRENCY,
  STUDENTS_API_LAMBDA_BUNDLING_ASSET_EXCLUDES,
  STUDENTS_API_WARMUP_EVENTBRIDGE_RULE_NAME,
  STUDENTS_API_WARMUP_EVENTBRIDGE_RULE_ID,
  STUDENTS_API_WARMUP_EVENTBRIDGE_RULE_DESCRIPTION,
  STUDENTS_API_WARMUP_EVENTBRIDGE_RULE_RATE,
  STUDENTS_API_LAMBDA_ENV_VAR_KEY_SESSIONS_SUMMARY_UTC_START_INDEX_NAME,
  STUDENTS_API_LAMBDA_ENV_VAR_KEY_PAYMENT_DOC_URL_PARAMETER_PREFIX,
  PAYMENT_DOC_URL_PARAMETER_PREFIX,
  PAYMENT_DOC_URL_PARAMETER_ARN_RESOURCE_NAME,
  IMPORTED_STUDENTS_API_LAMBDA_ENV_VAR_KEY_STUDENTS_METADATA_TABLE_NAME,
  IMPORTED_STUDENTS_API_LAMBDA_ENV_VAR_KEY_STUDENTS_TABLE_NAME,
  IMPORTED_STUDENTS_API_LAMBDA_ENV_VAR_KEY_SESSIONS_TABLE_NAME,
  IMPORTED_STUDENTS_API_LAMBDA_ENV_VAR_KEY_TUTORS_TABLE_NAME,
  IMPORTED_STUDENTS_API_LAMBDA_ENV_VAR_KEY_TRANSACTIONS_TABLE_NAME,
  STUDENTS_API_LAMBDA_READABLE_TUTOR_ATTRIBUTES,
  STUDENTS_API_LAMBDA_READABLE_TRANSACTION_ATTRIBUTES,
  IMPORTED_SESSIONS_SUMMARY_UTC_START_INDEX_NAME,
  WEB_APP_API_STUDENTS_PATH,
  WEB_APP_API_STUDENT_NAME_PATH,
  WEB_APP_API_SESSIONS_PATH,
  WEB_APP_API_UPCOMING_PATH,
  WEB_APP_API_HISTORY_PATH,
  WEB_APP_API_PAYMENTS_PATH,
  WEB_APP_API_COGNITO_AUTHORIZER_NAME,
  WEB_APP_API_COGNITO_AUTHORIZER_ID,
  METRICS_NAMESPACE,
  SESSION_CANCELLATIONS_TABLE_NAME,
  SESSION_CANCELLATIONS_TABLE_ID,
  SESSION_CANCELLATIONS_TABLE_PARTITION_KEY,
  SESSION_CANCELLATIONS_TABLE_SORT_KEY,
  GOOGLE_CREDENTIALS_SECRET_NAME,
  GOOGLE_CREDENTIALS_SECRET_ID,
  GOOGLE_CREDENTIALS_SECRET_DESCRIPTION,
  GOOGLE_CREDENTIALS_SECRET_PLACEHOLDER,
  GOOGLE_CREDENTIALS_SECRET_KEY_CLIENT_ID,
  GOOGLE_CREDENTIALS_SECRET_KEY_CLIENT_SECRET,
  GOOGLE_CREDENTIALS_SECRET_KEY_REFRESH_TOKEN,
  STUDENTS_API_LAMBDA_ENV_VAR_KEY_SESSION_CANCELLATIONS_TABLE_NAME,
  STUDENTS_API_LAMBDA_READABLE_SESSION_CANCELLATION_ATTRIBUTES,
  CANCEL_SESSION_LAMBDA_NAME,
  CANCEL_SESSION_LAMBDA_ID,
  CANCEL_SESSION_LAMBDA_RUNTIME,
  CANCEL_SESSION_LAMBDA_ENTRY,
  CANCEL_SESSION_LAMBDA_HANDLER,
  CANCEL_SESSION_LAMBDA_TIMEOUT,
  CANCEL_SESSION_LAMBDA_MEMORY_SIZE,
  CANCEL_SESSION_LAMBDA_RESERVED_CONCURRENCY,
  CANCEL_SESSION_LAMBDA_BUNDLING_ASSET_EXCLUDES,
  CANCEL_SESSION_WARMUP_EVENTBRIDGE_RULE_NAME,
  CANCEL_SESSION_WARMUP_EVENTBRIDGE_RULE_ID,
  CANCEL_SESSION_WARMUP_EVENTBRIDGE_RULE_DESCRIPTION,
  CANCEL_SESSION_WARMUP_EVENTBRIDGE_RULE_RATE,
  CANCEL_SESSION_LAMBDA_ENV_VAR_KEY_SESSION_CANCELLATIONS_TABLE_NAME,
  CANCEL_SESSION_LAMBDA_ENV_VAR_KEY_SESSIONS_SUMMARY_UTC_START_INDEX_NAME,
  CANCEL_SESSION_LAMBDA_ENV_VAR_KEY_GOOGLE_CREDENTIALS_SECRET_NAME,
  CANCEL_SESSION_LAMBDA_ENV_VAR_KEY_TWILIO_MESSAGING_CREDENTIALS_SECRET_NAME,
  CANCEL_SESSION_LAMBDA_ENV_VAR_KEY_DISCORD_SECRETS_ARN,
  IMPORTED_CANCEL_SESSION_LAMBDA_ENV_VAR_KEY_STUDENTS_METADATA_TABLE_NAME,
  IMPORTED_CANCEL_SESSION_LAMBDA_ENV_VAR_KEY_SESSIONS_TABLE_NAME,
  IMPORTED_CANCEL_SESSION_LAMBDA_ENV_VAR_KEY_TUTORS_TABLE_NAME,
  IMPORTED_CANCEL_SESSION_LAMBDA_ENV_VAR_KEY_TUTORS_METADATA_TABLE_NAME,
  CANCEL_SESSION_LAMBDA_WRITABLE_STUDENT_METADATA_ATTRIBUTES,
  CANCEL_SESSION_LAMBDA_READABLE_TUTOR_ATTRIBUTES,
  CANCEL_SESSION_LAMBDA_READABLE_TUTOR_METADATA_ATTRIBUTES,
  CANCEL_SESSION_LAMBDA_ALLOWED_RETURN_VALUES,
  WEB_APP_API_SESSION_ID_PATH,
  WEB_APP_API_CANCEL_PATH,
  ALARM_CANCEL_SESSION_LAMBDA_ERRORS_ID,
  ALARM_CANCEL_SESSION_LAMBDA_ERRORS_NAME,
  ALARM_CANCEL_SESSION_LAMBDA_ERRORS_DESCRIPTION,
  ALARM_CANCEL_SESSION_LAMBDA_ERRORS_PERIOD,
  ALARM_CANCEL_SESSION_LAMBDA_ERRORS_THRESHOLD,
} from "../config/constants";

export interface MathPracsWebAppStackProps extends cdk.StackProps {
  webAppEnabled: boolean;
}

export class MathPracsWebAppStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props: MathPracsWebAppStackProps) {
    super(scope, id, props);

    const discordSecretsArn = cdk.Fn.importValue('MathPracs-DiscordCredentials-Arn');
    const studentsMetadataV2TableArn = cdk.Fn.importValue('MathPracs-StudentsMetadataV2Table-Arn');

    const importedStudentsMetadataV2TableName = dynamodb.Table.fromTableArn(this, 'StudentsMetadataV2TableName', studentsMetadataV2TableArn).tableName;

    const studentsV2TableArn = cdk.Fn.importValue('MathPracs-StudentsV2Table-Arn');
    const sessionsTableArn = cdk.Fn.importValue('MathPracs-SessionsTable-Arn');

    const importedStudentsV2TableName = dynamodb.Table.fromTableArn(this, 'StudentsV2TableName', studentsV2TableArn).tableName;
    const importedSessionsTableName = dynamodb.Table.fromTableArn(this, 'SessionsTableName', sessionsTableArn).tableName;

    const tutorsV2TableArn = cdk.Fn.importValue('MathPracs-TutorsV2Table-Arn');
    const importedTutorsV2TableName = dynamodb.Table.fromTableArn(this, 'TutorsV2TableName', tutorsV2TableArn).tableName;

    const tutorsMetadataV2TableArn = cdk.Fn.importValue('MathPracs-TutorsMetadataV2Table-Arn');
    const importedTutorsMetadataV2TableName = dynamodb.Table.fromTableArn(this, 'TutorsMetadataV2TableName', tutorsMetadataV2TableArn).tableName;

    const transactionsTableArn = cdk.Fn.importValue('MathPracs-TransactionsTable-Arn');
    const importedTransactionsTableName = dynamodb.Table.fromTableArn(this, 'TransactionsTableName', transactionsTableArn).tableName;

    const twilioCredentialsSecret = secretsmanager.Secret.fromSecretNameV2(this, TWILIO_CREDENTIALS_SECRET_ID, TWILIO_CREDENTIALS_SECRET_NAME);

    const twilioMessagingCredentialsSecret = new secretsmanager.Secret(this, TWILIO_MESSAGING_CREDENTIALS_SECRET_ID, {
      secretName: TWILIO_MESSAGING_CREDENTIALS_SECRET_NAME,
      description: TWILIO_MESSAGING_CREDENTIALS_SECRET_DESCRIPTION,
      generateSecretString: {
        secretStringTemplate: JSON.stringify({
          [TWILIO_MESSAGING_CREDENTIALS_SECRET_KEY_ACCOUNT_SID]: '',
          [TWILIO_MESSAGING_CREDENTIALS_SECRET_KEY_API_KEY_SID]: '',
          [TWILIO_MESSAGING_CREDENTIALS_SECRET_KEY_API_KEY_SECRET]: '',
          [TWILIO_MESSAGING_CREDENTIALS_SECRET_KEY_PHONE_NUMBER]: ''
        }),
        generateStringKey: TWILIO_MESSAGING_CREDENTIALS_SECRET_PLACEHOLDER,
        excludeCharacters: '"@/\\'
      }
    });

    const turnstileCredentialsSecret = new secretsmanager.Secret(this, TURNSTILE_CREDENTIALS_SECRET_ID, {
      secretName: TURNSTILE_CREDENTIALS_SECRET_NAME,
      description: TURNSTILE_CREDENTIALS_SECRET_DESCRIPTION,
      generateSecretString: {
        secretStringTemplate: JSON.stringify({
          [TURNSTILE_CREDENTIALS_SECRET_KEY_SECRET_KEY]: ''
        }),
        generateStringKey: TURNSTILE_CREDENTIALS_SECRET_PLACEHOLDER,
        excludeCharacters: '"@/\\'
      }
    });

    const googleCredentialsSecret = new secretsmanager.Secret(this, GOOGLE_CREDENTIALS_SECRET_ID, {
      secretName: GOOGLE_CREDENTIALS_SECRET_NAME,
      description: GOOGLE_CREDENTIALS_SECRET_DESCRIPTION,
      generateSecretString: {
        secretStringTemplate: JSON.stringify({
          [GOOGLE_CREDENTIALS_SECRET_KEY_CLIENT_ID]: '',
          [GOOGLE_CREDENTIALS_SECRET_KEY_CLIENT_SECRET]: '',
          [GOOGLE_CREDENTIALS_SECRET_KEY_REFRESH_TOKEN]: ''
        }),
        generateStringKey: GOOGLE_CREDENTIALS_SECRET_PLACEHOLDER,
        excludeCharacters: '"@/\\'
      }
    });

    const turnstileSiteKey = TURNSTILE_SITE_KEYS_BY_ACCOUNT[this.account];
    if (!turnstileSiteKey) {
      throw new Error(`No Turnstile site key for account ${this.account}`);
    }

    const frontendDomainName = FRONTEND_DOMAIN_NAMES_BY_ACCOUNT[this.account];
    if (!frontendDomainName) {
      throw new Error(`No frontend domain name for account ${this.account}`);
    }

    const frontendCertificate = new acm.Certificate(this, FRONTEND_CERTIFICATE_ID, {
      domainName: frontendDomainName,
      validation: acm.CertificateValidation.fromDns(),
    });

    const frontendRequestFunction = new cloudfront.Function(this, FRONTEND_REQUEST_FUNCTION_ID, {
      functionName: FRONTEND_REQUEST_FUNCTION_NAME,
      runtime: cloudfront.FunctionRuntime.JS_2_0,
      code: cloudfront.FunctionCode.fromInline(`function handler(event) {
  var request = event.request;
  if (request.headers.host.value !== '${frontendDomainName}') {
    return {
      statusCode: 301,
      statusDescription: 'Moved Permanently',
      headers: { location: { value: 'https://${frontendDomainName}' + request.uri } },
    };
  }
  var lastPathSegment = request.uri.split('/').pop();
  if (lastPathSegment.indexOf('.') === -1) {
    request.uri = '${FRONTEND_INDEX_PAGE_PATH}';
  }
  return request;
}`),
    });

    const frontendBucket = new s3.Bucket(this, FRONTEND_BUCKET_ID, {
      bucketName: `${FRONTEND_BUCKET_NAME}-${this.account}`,
      blockPublicAccess: s3.BlockPublicAccess.BLOCK_ALL,
      encryption: s3.BucketEncryption.S3_MANAGED,
      enforceSSL: true,
      removalPolicy: cdk.RemovalPolicy.RETAIN,
    });

    const api = new apigateway.RestApi(this, WEB_APP_API_ID, {
      restApiName: WEB_APP_API_NAME,
      description: WEB_APP_API_DESCRIPTION,
      deployOptions: {
        throttlingRateLimit: props.webAppEnabled ? WEB_APP_API_THROTTLING_RATE_LIMIT : 0,
        throttlingBurstLimit: props.webAppEnabled ? WEB_APP_API_THROTTLING_BURST_LIMIT : 0,
      },
    });

    const originVerifySecret = new secretsmanager.Secret(this, ORIGIN_VERIFY_SECRET_ID, {
      secretName: ORIGIN_VERIFY_SECRET_NAME,
      generateSecretString: {
        passwordLength: ORIGIN_VERIFY_SECRET_LENGTH,
        excludePunctuation: true,
      },
    });
    const originVerifySecretValue = originVerifySecret.secretValue.unsafeUnwrap();

    const frontendResponseFunction = new cloudfront.Function(this, FRONTEND_RESPONSE_FUNCTION_ID, {
      functionName: FRONTEND_RESPONSE_FUNCTION_NAME,
      runtime: cloudfront.FunctionRuntime.JS_2_0,
      code: cloudfront.FunctionCode.fromInline(`function handler(event) {
  var response = event.response;
  response.headers['content-security-policy'] = { value: "${[...FRONTEND_CONTENT_SECURITY_POLICY_DIRECTIVES, "connect-src 'self'"].join('; ')}" };
  return response;
}`),
    });

    const frontendApiResponseFunction = new cloudfront.Function(this, FRONTEND_API_RESPONSE_FUNCTION_ID, {
      functionName: FRONTEND_API_RESPONSE_FUNCTION_NAME,
      runtime: cloudfront.FunctionRuntime.JS_2_0,
      code: cloudfront.FunctionCode.fromInline(`function handler(event) {
  var response = event.response;
  response.headers['content-security-policy'] = { value: "${API_CONTENT_SECURITY_POLICY}" };
  response.headers['x-frame-options'] = { value: 'DENY' };
  response.headers['referrer-policy'] = { value: 'no-referrer' };
  response.headers['cache-control'] = { value: '${API_CACHE_CONTROL}' };
  return response;
}`),
    });

    const frontendApiRequestFunction = new cloudfront.Function(this, FRONTEND_API_REQUEST_FUNCTION_ID, {
      functionName: FRONTEND_API_REQUEST_FUNCTION_NAME,
      runtime: cloudfront.FunctionRuntime.JS_2_0,
      code: cloudfront.FunctionCode.fromInline(`function handler(event) {
  var request = event.request;
  if (request.method === 'POST') {
    var contentType = request.headers['content-type'];
    if (!contentType || contentType.value.split(';')[0].trim().toLowerCase() !== '${API_ALLOWED_POST_CONTENT_TYPE}') {
      return { statusCode: 415, statusDescription: 'Unsupported Media Type' };
    }
  }
  request.uri = request.uri.substring(${FRONTEND_API_PATH_PREFIX.length}) || '/';
  var idToken = request.cookies['${ID_TOKEN_COOKIE_NAME}'];
  if (idToken) {
    request.headers.authorization = { value: idToken.value };
  } else {
    delete request.headers.authorization;
  }
  return request;
}`),
    });

    const frontendWebAcl = new wafv2.CfnWebACL(this, FRONTEND_WEB_ACL_ID, {
      name: FRONTEND_WEB_ACL_NAME,
      scope: 'CLOUDFRONT',
      defaultAction: { allow: {} },
      visibilityConfig: {
        cloudWatchMetricsEnabled: true,
        metricName: FRONTEND_WEB_ACL_METRIC_NAME,
        sampledRequestsEnabled: true,
      },
      rules: [
        {
          name: FRONTEND_WEB_ACL_API_IP_RATE_LIMIT_RULE_NAME,
          priority: 0,
          action: { block: {} },
          statement: {
            rateBasedStatement: {
              aggregateKeyType: 'IP',
              limit: WEB_APP_API_WEB_ACL_IP_RATE_LIMIT,
              evaluationWindowSec: WEB_APP_API_WEB_ACL_IP_RATE_LIMIT_EVALUATION_WINDOW_SECONDS,
              scopeDownStatement: {
                byteMatchStatement: {
                  fieldToMatch: { uriPath: {} },
                  positionalConstraint: 'STARTS_WITH',
                  searchString: `${FRONTEND_API_PATH_PREFIX}/`,
                  textTransformations: [{ priority: 0, type: 'URL_DECODE' }, { priority: 1, type: 'NORMALIZE_PATH' }],
                },
              },
            },
          },
          visibilityConfig: {
            cloudWatchMetricsEnabled: true,
            metricName: FRONTEND_WEB_ACL_API_IP_RATE_LIMIT_RULE_METRIC_NAME,
            sampledRequestsEnabled: true,
          },
        },
        {
          name: FRONTEND_WEB_ACL_IP_REPUTATION_RULE_NAME,
          priority: 1,
          overrideAction: { none: {} },
          statement: {
            managedRuleGroupStatement: {
              vendorName: WEB_APP_API_WEB_ACL_MANAGED_RULE_GROUP_VENDOR_NAME,
              name: WEB_APP_API_WEB_ACL_IP_REPUTATION_MANAGED_RULE_GROUP_NAME,
            },
          },
          visibilityConfig: {
            cloudWatchMetricsEnabled: true,
            metricName: FRONTEND_WEB_ACL_IP_REPUTATION_RULE_METRIC_NAME,
            sampledRequestsEnabled: true,
          },
        },
        {
          name: FRONTEND_WEB_ACL_COMMON_RULE_SET_RULE_NAME,
          priority: 2,
          overrideAction: { none: {} },
          statement: {
            managedRuleGroupStatement: {
              vendorName: WEB_APP_API_WEB_ACL_MANAGED_RULE_GROUP_VENDOR_NAME,
              name: WEB_APP_API_WEB_ACL_COMMON_RULE_SET_MANAGED_RULE_GROUP_NAME,
            },
          },
          visibilityConfig: {
            cloudWatchMetricsEnabled: true,
            metricName: FRONTEND_WEB_ACL_COMMON_RULE_SET_RULE_METRIC_NAME,
            sampledRequestsEnabled: true,
          },
        },
        {
          name: FRONTEND_WEB_ACL_KNOWN_BAD_INPUTS_RULE_NAME,
          priority: 3,
          overrideAction: { none: {} },
          statement: {
            managedRuleGroupStatement: {
              vendorName: WEB_APP_API_WEB_ACL_MANAGED_RULE_GROUP_VENDOR_NAME,
              name: WEB_APP_API_WEB_ACL_KNOWN_BAD_INPUTS_MANAGED_RULE_GROUP_NAME,
            },
          },
          visibilityConfig: {
            cloudWatchMetricsEnabled: true,
            metricName: FRONTEND_WEB_ACL_KNOWN_BAD_INPUTS_RULE_METRIC_NAME,
            sampledRequestsEnabled: true,
          },
        },
      ],
    });

    const frontendDistribution = new cloudfront.Distribution(this, FRONTEND_DISTRIBUTION_ID, {
      enabled: props.webAppEnabled,
      defaultBehavior: {
        origin: origins.S3BucketOrigin.withOriginAccessControl(frontendBucket),
        viewerProtocolPolicy: cloudfront.ViewerProtocolPolicy.REDIRECT_TO_HTTPS,
        responseHeadersPolicy: cloudfront.ResponseHeadersPolicy.SECURITY_HEADERS,
        functionAssociations: [{
          function: frontendRequestFunction,
          eventType: cloudfront.FunctionEventType.VIEWER_REQUEST,
        }, {
          function: frontendResponseFunction,
          eventType: cloudfront.FunctionEventType.VIEWER_RESPONSE,
        }],
      },
      additionalBehaviors: {
        [FRONTEND_API_PATH_PATTERN]: {
          origin: new origins.RestApiOrigin(api, {
            customHeaders: { [ORIGIN_VERIFY_HEADER_NAME]: originVerifySecretValue },
          }),
          viewerProtocolPolicy: cloudfront.ViewerProtocolPolicy.HTTPS_ONLY,
          allowedMethods: cloudfront.AllowedMethods.ALLOW_ALL,
          cachePolicy: cloudfront.CachePolicy.CACHING_DISABLED,
          originRequestPolicy: cloudfront.OriginRequestPolicy.ALL_VIEWER_EXCEPT_HOST_HEADER,
          responseHeadersPolicy: cloudfront.ResponseHeadersPolicy.SECURITY_HEADERS,
          functionAssociations: [{
            function: frontendApiRequestFunction,
            eventType: cloudfront.FunctionEventType.VIEWER_REQUEST,
          }, {
            function: frontendApiResponseFunction,
            eventType: cloudfront.FunctionEventType.VIEWER_RESPONSE,
          }],
        },
      },
      domainNames: [frontendDomainName],
      certificate: frontendCertificate,
      webAclId: frontendWebAcl.attrArn,
      defaultRootObject: 'index.html',
    });

    const frontendPlanSubscription = new pricingplanmanager.CfnSubscription(this, FRONTEND_PLAN_SUBSCRIPTION_ID, {
      planFamily: FRONTEND_PLAN_FAMILY,
      planTier: FRONTEND_PLAN_TIER,
      resourceArns: [frontendDistribution.distributionArn, frontendWebAcl.attrArn],
    });

    const frontendUrl = `https://${frontendDomainName}`;

    const frontendDeployment = new s3deploy.BucketDeployment(this, FRONTEND_DEPLOYMENT_ID, {
      destinationBucket: frontendBucket,
      sources: [
        s3deploy.Source.asset(FRONTEND_DEPLOYMENT_SOURCE),
        s3deploy.Source.jsonData(FRONTEND_CONFIG_FILE_NAME, { turnstileSiteKey }),
      ],
      distribution: props.webAppEnabled ? frontendDistribution : undefined,
      distributionPaths: props.webAppEnabled ? ['/*'] : undefined,
    });
    frontendPlanSubscription.node.addDependency(frontendDeployment);

    const loginAttemptsTable = new dynamodb.Table(this, LOGIN_ATTEMPTS_TABLE_ID, {
      tableName: LOGIN_ATTEMPTS_TABLE_NAME,
      partitionKey: { name: 'phoneNumber', type: dynamodb.AttributeType.STRING },
      billingMode: dynamodb.BillingMode.PAY_PER_REQUEST,
      timeToLiveAttribute: LOGIN_ATTEMPTS_TABLE_TIME_TO_LIVE_ATTRIBUTE,
      removalPolicy: cdk.RemovalPolicy.RETAIN,
    });

    const sessionCancellationsTable = new dynamodb.Table(this, SESSION_CANCELLATIONS_TABLE_ID, {
      tableName: SESSION_CANCELLATIONS_TABLE_NAME,
      partitionKey: { name: SESSION_CANCELLATIONS_TABLE_PARTITION_KEY, type: dynamodb.AttributeType.STRING },
      sortKey: { name: SESSION_CANCELLATIONS_TABLE_SORT_KEY, type: dynamodb.AttributeType.STRING },
      billingMode: dynamodb.BillingMode.PAY_PER_REQUEST,
      removalPolicy: cdk.RemovalPolicy.RETAIN,
    });

    const userPool = new cognito.UserPool(this, USER_POOL_ID, {
      userPoolName: USER_POOL_NAME,
      featurePlan: USER_POOL_FEATURE_PLAN,
      selfSignUpEnabled: false,
      signInAliases: { username: true },
      removalPolicy: cdk.RemovalPolicy.RETAIN,
    });

    const userPoolClient = userPool.addClient(USER_POOL_CLIENT_ID, {
      userPoolClientName: USER_POOL_CLIENT_NAME,
      generateSecret: true,
      authFlows: { custom: true },
      disableOAuth: true,
      writeAttributes: new cognito.ClientAttributes().withStandardAttributes({ locale: true }),
      idTokenValidity: USER_POOL_CLIENT_ID_TOKEN_VALIDITY,
      accessTokenValidity: USER_POOL_CLIENT_ACCESS_TOKEN_VALIDITY,
      refreshTokenValidity: USER_POOL_CLIENT_REFRESH_TOKEN_VALIDITY,
    });

    const cfnUserPoolClient = userPoolClient.node.defaultChild as cognito.CfnUserPoolClient;
    cfnUserPoolClient.addPropertyOverride(USER_POOL_CLIENT_PUBLISH_SECRETS_IN_SECRETS_MANAGER_PROPERTY, true);
    const userPoolClientSecretArn = cfnUserPoolClient.getAtt(USER_POOL_CLIENT_SECRET_ARN_ATTRIBUTE).toString();

    const verifyServiceSetupLambda = new python.PythonFunction(this, VERIFY_SERVICE_SETUP_LAMBDA_ID, {
      functionName: VERIFY_SERVICE_SETUP_LAMBDA_NAME,
      runtime: VERIFY_SERVICE_SETUP_LAMBDA_RUNTIME,
      entry: VERIFY_SERVICE_SETUP_LAMBDA_ENTRY,
      handler: VERIFY_SERVICE_SETUP_LAMBDA_HANDLER,
      timeout: VERIFY_SERVICE_SETUP_LAMBDA_TIMEOUT,
      memorySize: VERIFY_SERVICE_SETUP_LAMBDA_MEMORY_SIZE,
      logRetention: LAMBDA_LOG_RETENTION,
      bundling: { assetExcludes: VERIFY_SERVICE_SETUP_LAMBDA_BUNDLING_ASSET_EXCLUDES },
    });

    verifyServiceSetupLambda.addEnvironment(VERIFY_SERVICE_SETUP_LAMBDA_ENV_VAR_KEY_TWILIO_CREDENTIALS_SECRET_NAME, TWILIO_CREDENTIALS_SECRET_NAME);

    twilioCredentialsSecret.grantRead(verifyServiceSetupLambda);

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
        [VERIFY_SERVICE_PROPERTY_RATE_LIMIT_UNIQUE_NAME]: VERIFY_SERVICE_RATE_LIMIT_UNIQUE_NAME,
        [VERIFY_SERVICE_PROPERTY_RATE_LIMIT_DESCRIPTION]: VERIFY_SERVICE_RATE_LIMIT_DESCRIPTION,
        [VERIFY_SERVICE_PROPERTY_RATE_LIMIT_MAX]: VERIFY_SERVICE_RATE_LIMIT_MAX,
        [VERIFY_SERVICE_PROPERTY_RATE_LIMIT_INTERVAL_SECONDS]: VERIFY_SERVICE_RATE_LIMIT_INTERVAL.toSeconds(),
      },
    });

    const authChallengeLambda = new python.PythonFunction(this, AUTH_CHALLENGE_LAMBDA_ID, {
      functionName: AUTH_CHALLENGE_LAMBDA_NAME,
      runtime: AUTH_CHALLENGE_LAMBDA_RUNTIME,
      entry: AUTH_CHALLENGE_LAMBDA_ENTRY,
      handler: AUTH_CHALLENGE_LAMBDA_HANDLER,
      timeout: AUTH_CHALLENGE_LAMBDA_TIMEOUT,
      memorySize: AUTH_CHALLENGE_LAMBDA_MEMORY_SIZE,
      logRetention: LAMBDA_LOG_RETENTION,
      bundling: { assetExcludes: AUTH_CHALLENGE_LAMBDA_BUNDLING_ASSET_EXCLUDES },
    });

    const authChallengeWarmupScheduleRule = new events.Rule(this, AUTH_CHALLENGE_WARMUP_EVENTBRIDGE_RULE_ID, {
      ruleName: AUTH_CHALLENGE_WARMUP_EVENTBRIDGE_RULE_NAME,
      description: AUTH_CHALLENGE_WARMUP_EVENTBRIDGE_RULE_DESCRIPTION,
      schedule: events.Schedule.rate(AUTH_CHALLENGE_WARMUP_EVENTBRIDGE_RULE_RATE),
    });

    authChallengeWarmupScheduleRule.addTarget(new targets.LambdaFunction(authChallengeLambda, {
      event: events.RuleTargetInput.fromObject({ [WARMUP_EVENT_KEY]: true }),
    }));

    authChallengeLambda.addEnvironment(AUTH_CHALLENGE_LAMBDA_ENV_VAR_KEY_TWILIO_CREDENTIALS_SECRET_NAME, TWILIO_CREDENTIALS_SECRET_NAME);
    authChallengeLambda.addEnvironment(AUTH_CHALLENGE_LAMBDA_ENV_VAR_KEY_VERIFY_SERVICE_SID, verifyService.ref);

    twilioCredentialsSecret.grantRead(authChallengeLambda);

    authChallengeLambda.addToRolePolicy(new iam.PolicyStatement({
      actions: ['cloudwatch:PutMetricData'],
      resources: ['*'],
      conditions: {
        StringEquals: { 'cloudwatch:namespace': METRICS_NAMESPACE }
      }
    }));

    userPool.addTrigger(cognito.UserPoolOperation.DEFINE_AUTH_CHALLENGE, authChallengeLambda);
    userPool.addTrigger(cognito.UserPoolOperation.CREATE_AUTH_CHALLENGE, authChallengeLambda);
    userPool.addTrigger(cognito.UserPoolOperation.VERIFY_AUTH_CHALLENGE_RESPONSE, authChallengeLambda);

    const sendLoginCodeLambda = new python.PythonFunction(this, SEND_LOGIN_CODE_LAMBDA_ID, {
      functionName: SEND_LOGIN_CODE_LAMBDA_NAME,
      runtime: SEND_LOGIN_CODE_LAMBDA_RUNTIME,
      entry: SEND_LOGIN_CODE_LAMBDA_ENTRY,
      handler: SEND_LOGIN_CODE_LAMBDA_HANDLER,
      timeout: SEND_LOGIN_CODE_LAMBDA_TIMEOUT,
      memorySize: SEND_LOGIN_CODE_LAMBDA_MEMORY_SIZE,
      logRetention: LAMBDA_LOG_RETENTION,
      reservedConcurrentExecutions: SEND_LOGIN_CODE_LAMBDA_RESERVED_CONCURRENCY,
      bundling: { assetExcludes: SEND_LOGIN_CODE_LAMBDA_BUNDLING_ASSET_EXCLUDES },
    });

    const sendLoginCodeWarmupScheduleRule = new events.Rule(this, SEND_LOGIN_CODE_WARMUP_EVENTBRIDGE_RULE_ID, {
      ruleName: SEND_LOGIN_CODE_WARMUP_EVENTBRIDGE_RULE_NAME,
      description: SEND_LOGIN_CODE_WARMUP_EVENTBRIDGE_RULE_DESCRIPTION,
      schedule: events.Schedule.rate(SEND_LOGIN_CODE_WARMUP_EVENTBRIDGE_RULE_RATE),
    });

    sendLoginCodeWarmupScheduleRule.addTarget(new targets.LambdaFunction(sendLoginCodeLambda, {
      event: events.RuleTargetInput.fromObject({ [WARMUP_EVENT_KEY]: true }),
    }));

    sendLoginCodeLambda.addEnvironment(SEND_LOGIN_CODE_LAMBDA_ENV_VAR_KEY_TWILIO_CREDENTIALS_SECRET_NAME, TWILIO_CREDENTIALS_SECRET_NAME);
    sendLoginCodeLambda.addEnvironment(SEND_LOGIN_CODE_LAMBDA_ENV_VAR_KEY_TURNSTILE_CREDENTIALS_SECRET_NAME, TURNSTILE_CREDENTIALS_SECRET_NAME);
    sendLoginCodeLambda.addEnvironment(SEND_LOGIN_CODE_LAMBDA_ENV_VAR_KEY_VERIFY_SERVICE_SID, verifyService.ref);
    sendLoginCodeLambda.addEnvironment(SEND_LOGIN_CODE_LAMBDA_ENV_VAR_KEY_VERIFY_RATE_LIMIT_UNIQUE_NAME, VERIFY_SERVICE_RATE_LIMIT_UNIQUE_NAME);
    sendLoginCodeLambda.addEnvironment(SEND_LOGIN_CODE_LAMBDA_ENV_VAR_KEY_LOGIN_ATTEMPTS_TABLE_NAME, loginAttemptsTable.tableName);
    sendLoginCodeLambda.addEnvironment(IMPORTED_SEND_LOGIN_CODE_LAMBDA_ENV_VAR_KEY_STUDENTS_METADATA_TABLE_NAME, importedStudentsMetadataV2TableName);

    sendLoginCodeLambda.addToRolePolicy(new iam.PolicyStatement({
      actions: ['dynamodb:GetItem', 'dynamodb:UpdateItem', 'dynamodb:DeleteItem'],
      resources: [loginAttemptsTable.tableArn]
    }));

    sendLoginCodeLambda.addToRolePolicy(new iam.PolicyStatement({
      actions: ['dynamodb:Scan', 'dynamodb:GetItem', 'dynamodb:Query'],
      resources: [studentsMetadataV2TableArn]
    }));

    twilioCredentialsSecret.grantRead(sendLoginCodeLambda);
    turnstileCredentialsSecret.grantRead(sendLoginCodeLambda);

    sendLoginCodeLambda.addToRolePolicy(new iam.PolicyStatement({
      actions: ['cloudwatch:PutMetricData'],
      resources: ['*'],
      conditions: {
        StringEquals: { 'cloudwatch:namespace': METRICS_NAMESPACE }
      }
    }));

    const verifyLoginCodeLambda = new python.PythonFunction(this, VERIFY_LOGIN_CODE_LAMBDA_ID, {
      functionName: VERIFY_LOGIN_CODE_LAMBDA_NAME,
      runtime: VERIFY_LOGIN_CODE_LAMBDA_RUNTIME,
      entry: VERIFY_LOGIN_CODE_LAMBDA_ENTRY,
      handler: VERIFY_LOGIN_CODE_LAMBDA_HANDLER,
      timeout: VERIFY_LOGIN_CODE_LAMBDA_TIMEOUT,
      memorySize: VERIFY_LOGIN_CODE_LAMBDA_MEMORY_SIZE,
      logRetention: LAMBDA_LOG_RETENTION,
      reservedConcurrentExecutions: VERIFY_LOGIN_CODE_LAMBDA_RESERVED_CONCURRENCY,
      bundling: { assetExcludes: VERIFY_LOGIN_CODE_LAMBDA_BUNDLING_ASSET_EXCLUDES },
    });

    const verifyLoginCodeWarmupScheduleRule = new events.Rule(this, VERIFY_LOGIN_CODE_WARMUP_EVENTBRIDGE_RULE_ID, {
      ruleName: VERIFY_LOGIN_CODE_WARMUP_EVENTBRIDGE_RULE_NAME,
      description: VERIFY_LOGIN_CODE_WARMUP_EVENTBRIDGE_RULE_DESCRIPTION,
      schedule: events.Schedule.rate(VERIFY_LOGIN_CODE_WARMUP_EVENTBRIDGE_RULE_RATE),
    });

    verifyLoginCodeWarmupScheduleRule.addTarget(new targets.LambdaFunction(verifyLoginCodeLambda, {
      event: events.RuleTargetInput.fromObject({ [WARMUP_EVENT_KEY]: true }),
    }));

    verifyLoginCodeLambda.addEnvironment(VERIFY_LOGIN_CODE_LAMBDA_ENV_VAR_KEY_USER_POOL_ID, userPool.userPoolId);
    verifyLoginCodeLambda.addEnvironment(VERIFY_LOGIN_CODE_LAMBDA_ENV_VAR_KEY_USER_POOL_CLIENT_ID, userPoolClient.userPoolClientId);
    verifyLoginCodeLambda.addEnvironment(VERIFY_LOGIN_CODE_LAMBDA_ENV_VAR_KEY_USER_POOL_CLIENT_SECRET_ARN, userPoolClientSecretArn);
    verifyLoginCodeLambda.addEnvironment(VERIFY_LOGIN_CODE_LAMBDA_ENV_VAR_KEY_LOGIN_ATTEMPTS_TABLE_NAME, loginAttemptsTable.tableName);
    verifyLoginCodeLambda.addEnvironment(IMPORTED_VERIFY_LOGIN_CODE_LAMBDA_ENV_VAR_KEY_STUDENTS_METADATA_TABLE_NAME, importedStudentsMetadataV2TableName);

    verifyLoginCodeLambda.addToRolePolicy(new iam.PolicyStatement({
      actions: ['dynamodb:GetItem', 'dynamodb:UpdateItem', 'dynamodb:DeleteItem'],
      resources: [loginAttemptsTable.tableArn]
    }));

    verifyLoginCodeLambda.addToRolePolicy(new iam.PolicyStatement({
      actions: ['dynamodb:Scan', 'dynamodb:GetItem', 'dynamodb:Query'],
      resources: [studentsMetadataV2TableArn]
    }));

    verifyLoginCodeLambda.addToRolePolicy(new iam.PolicyStatement({
      actions: [
        'cognito-idp:AdminGetUser',
        'cognito-idp:AdminCreateUser',
        'cognito-idp:AdminSetUserPassword',
        'cognito-idp:AdminInitiateAuth',
        'cognito-idp:AdminRespondToAuthChallenge'
      ],
      resources: [userPool.userPoolArn]
    }));

    verifyLoginCodeLambda.addToRolePolicy(new iam.PolicyStatement({
      actions: ['secretsmanager:GetSecretValue'],
      resources: [userPoolClientSecretArn]
    }));

    verifyLoginCodeLambda.addToRolePolicy(new iam.PolicyStatement({
      actions: ['cloudwatch:PutMetricData'],
      resources: ['*'],
      conditions: {
        StringEquals: { 'cloudwatch:namespace': METRICS_NAMESPACE }
      }
    }));

    const refreshLoginLambda = new python.PythonFunction(this, REFRESH_LOGIN_LAMBDA_ID, {
      functionName: REFRESH_LOGIN_LAMBDA_NAME,
      runtime: REFRESH_LOGIN_LAMBDA_RUNTIME,
      entry: REFRESH_LOGIN_LAMBDA_ENTRY,
      handler: REFRESH_LOGIN_LAMBDA_HANDLER,
      timeout: REFRESH_LOGIN_LAMBDA_TIMEOUT,
      memorySize: REFRESH_LOGIN_LAMBDA_MEMORY_SIZE,
      logRetention: LAMBDA_LOG_RETENTION,
      reservedConcurrentExecutions: REFRESH_LOGIN_LAMBDA_RESERVED_CONCURRENCY,
      bundling: { assetExcludes: REFRESH_LOGIN_LAMBDA_BUNDLING_ASSET_EXCLUDES },
    });

    refreshLoginLambda.addEnvironment(REFRESH_LOGIN_LAMBDA_ENV_VAR_KEY_USER_POOL_ID, userPool.userPoolId);
    refreshLoginLambda.addEnvironment(REFRESH_LOGIN_LAMBDA_ENV_VAR_KEY_USER_POOL_CLIENT_ID, userPoolClient.userPoolClientId);
    refreshLoginLambda.addEnvironment(REFRESH_LOGIN_LAMBDA_ENV_VAR_KEY_USER_POOL_CLIENT_SECRET_ARN, userPoolClientSecretArn);

    refreshLoginLambda.addToRolePolicy(new iam.PolicyStatement({
      actions: [
        'cognito-idp:AdminInitiateAuth'
      ],
      resources: [userPool.userPoolArn]
    }));

    refreshLoginLambda.addToRolePolicy(new iam.PolicyStatement({
      actions: ['secretsmanager:GetSecretValue'],
      resources: [userPoolClientSecretArn]
    }));

    refreshLoginLambda.addToRolePolicy(new iam.PolicyStatement({
      actions: ['cloudwatch:PutMetricData'],
      resources: ['*'],
      conditions: {
        StringEquals: { 'cloudwatch:namespace': METRICS_NAMESPACE }
      }
    }));

    const logoutLambda = new python.PythonFunction(this, LOGOUT_LAMBDA_ID, {
      functionName: LOGOUT_LAMBDA_NAME,
      runtime: LOGOUT_LAMBDA_RUNTIME,
      entry: LOGOUT_LAMBDA_ENTRY,
      handler: LOGOUT_LAMBDA_HANDLER,
      timeout: LOGOUT_LAMBDA_TIMEOUT,
      memorySize: LOGOUT_LAMBDA_MEMORY_SIZE,
      logRetention: LAMBDA_LOG_RETENTION,
      reservedConcurrentExecutions: LOGOUT_LAMBDA_RESERVED_CONCURRENCY,
      bundling: { assetExcludes: LOGOUT_LAMBDA_BUNDLING_ASSET_EXCLUDES },
    });

    logoutLambda.addEnvironment(LOGOUT_LAMBDA_ENV_VAR_KEY_USER_POOL_CLIENT_ID, userPoolClient.userPoolClientId);
    logoutLambda.addEnvironment(LOGOUT_LAMBDA_ENV_VAR_KEY_USER_POOL_CLIENT_SECRET_ARN, userPoolClientSecretArn);

    logoutLambda.addToRolePolicy(new iam.PolicyStatement({
      actions: ['secretsmanager:GetSecretValue'],
      resources: [userPoolClientSecretArn]
    }));

    logoutLambda.addToRolePolicy(new iam.PolicyStatement({
      actions: ['cloudwatch:PutMetricData'],
      resources: ['*'],
      conditions: {
        StringEquals: { 'cloudwatch:namespace': METRICS_NAMESPACE }
      }
    }));

    const studentsApiLambda = new python.PythonFunction(this, STUDENTS_API_LAMBDA_ID, {
      functionName: STUDENTS_API_LAMBDA_NAME,
      runtime: STUDENTS_API_LAMBDA_RUNTIME,
      entry: STUDENTS_API_LAMBDA_ENTRY,
      handler: STUDENTS_API_LAMBDA_HANDLER,
      timeout: STUDENTS_API_LAMBDA_TIMEOUT,
      memorySize: STUDENTS_API_LAMBDA_MEMORY_SIZE,
      logRetention: LAMBDA_LOG_RETENTION,
      reservedConcurrentExecutions: STUDENTS_API_LAMBDA_RESERVED_CONCURRENCY,
      bundling: { assetExcludes: STUDENTS_API_LAMBDA_BUNDLING_ASSET_EXCLUDES },
    });

    const studentsApiWarmupScheduleRule = new events.Rule(this, STUDENTS_API_WARMUP_EVENTBRIDGE_RULE_ID, {
      ruleName: STUDENTS_API_WARMUP_EVENTBRIDGE_RULE_NAME,
      description: STUDENTS_API_WARMUP_EVENTBRIDGE_RULE_DESCRIPTION,
      schedule: events.Schedule.rate(STUDENTS_API_WARMUP_EVENTBRIDGE_RULE_RATE),
    });

    studentsApiWarmupScheduleRule.addTarget(new targets.LambdaFunction(studentsApiLambda, {
      event: events.RuleTargetInput.fromObject({ [WARMUP_EVENT_KEY]: true }),
    }));

    studentsApiLambda.addEnvironment(IMPORTED_STUDENTS_API_LAMBDA_ENV_VAR_KEY_STUDENTS_METADATA_TABLE_NAME, importedStudentsMetadataV2TableName);
    studentsApiLambda.addEnvironment(IMPORTED_STUDENTS_API_LAMBDA_ENV_VAR_KEY_STUDENTS_TABLE_NAME, importedStudentsV2TableName);
    studentsApiLambda.addEnvironment(IMPORTED_STUDENTS_API_LAMBDA_ENV_VAR_KEY_SESSIONS_TABLE_NAME, importedSessionsTableName);
    studentsApiLambda.addEnvironment(IMPORTED_STUDENTS_API_LAMBDA_ENV_VAR_KEY_TUTORS_TABLE_NAME, importedTutorsV2TableName);
    studentsApiLambda.addEnvironment(IMPORTED_STUDENTS_API_LAMBDA_ENV_VAR_KEY_TRANSACTIONS_TABLE_NAME, importedTransactionsTableName);
    studentsApiLambda.addEnvironment(STUDENTS_API_LAMBDA_ENV_VAR_KEY_SESSIONS_SUMMARY_UTC_START_INDEX_NAME, IMPORTED_SESSIONS_SUMMARY_UTC_START_INDEX_NAME);
    studentsApiLambda.addEnvironment(STUDENTS_API_LAMBDA_ENV_VAR_KEY_PAYMENT_DOC_URL_PARAMETER_PREFIX, PAYMENT_DOC_URL_PARAMETER_PREFIX);
    studentsApiLambda.addEnvironment(STUDENTS_API_LAMBDA_ENV_VAR_KEY_SESSION_CANCELLATIONS_TABLE_NAME, sessionCancellationsTable.tableName);

    studentsApiLambda.addToRolePolicy(new iam.PolicyStatement({
      actions: ['dynamodb:Scan'],
      resources: [studentsMetadataV2TableArn]
    }));

    studentsApiLambda.addToRolePolicy(new iam.PolicyStatement({
      actions: ['dynamodb:GetItem'],
      resources: [studentsV2TableArn]
    }));

    studentsApiLambda.addToRolePolicy(new iam.PolicyStatement({
      actions: ['dynamodb:Query'],
      resources: [`${sessionsTableArn}/index/${IMPORTED_SESSIONS_SUMMARY_UTC_START_INDEX_NAME}`]
    }));

    studentsApiLambda.addToRolePolicy(new iam.PolicyStatement({
      actions: ['dynamodb:Query'],
      resources: [transactionsTableArn],
      conditions: {
        'ForAllValues:StringEquals': { 'dynamodb:Attributes': STUDENTS_API_LAMBDA_READABLE_TRANSACTION_ATTRIBUTES },
        StringEqualsIfExists: { 'dynamodb:Select': 'SPECIFIC_ATTRIBUTES' },
      }
    }));

    studentsApiLambda.addToRolePolicy(new iam.PolicyStatement({
      actions: ['dynamodb:GetItem'],
      resources: [tutorsV2TableArn],
      conditions: {
        'ForAllValues:StringEquals': { 'dynamodb:Attributes': STUDENTS_API_LAMBDA_READABLE_TUTOR_ATTRIBUTES },
        StringEqualsIfExists: { 'dynamodb:Select': 'SPECIFIC_ATTRIBUTES' },
      }
    }));

    studentsApiLambda.addToRolePolicy(new iam.PolicyStatement({
      actions: ['dynamodb:Query'],
      resources: [sessionCancellationsTable.tableArn],
      conditions: {
        'ForAllValues:StringEquals': { 'dynamodb:Attributes': STUDENTS_API_LAMBDA_READABLE_SESSION_CANCELLATION_ATTRIBUTES },
        StringEqualsIfExists: { 'dynamodb:Select': 'SPECIFIC_ATTRIBUTES' },
      }
    }));

    studentsApiLambda.addToRolePolicy(new iam.PolicyStatement({
      actions: ['ssm:GetParameter'],
      resources: [this.formatArn({ service: 'ssm', resource: 'parameter', resourceName: PAYMENT_DOC_URL_PARAMETER_ARN_RESOURCE_NAME })]
    }));

    studentsApiLambda.addToRolePolicy(new iam.PolicyStatement({
      actions: ['cloudwatch:PutMetricData'],
      resources: ['*'],
      conditions: {
        StringEquals: { 'cloudwatch:namespace': METRICS_NAMESPACE }
      }
    }));

    const cancelSessionLambda = new python.PythonFunction(this, CANCEL_SESSION_LAMBDA_ID, {
      functionName: CANCEL_SESSION_LAMBDA_NAME,
      runtime: CANCEL_SESSION_LAMBDA_RUNTIME,
      entry: CANCEL_SESSION_LAMBDA_ENTRY,
      handler: CANCEL_SESSION_LAMBDA_HANDLER,
      timeout: CANCEL_SESSION_LAMBDA_TIMEOUT,
      memorySize: CANCEL_SESSION_LAMBDA_MEMORY_SIZE,
      logRetention: LAMBDA_LOG_RETENTION,
      reservedConcurrentExecutions: CANCEL_SESSION_LAMBDA_RESERVED_CONCURRENCY,
      bundling: { assetExcludes: CANCEL_SESSION_LAMBDA_BUNDLING_ASSET_EXCLUDES },
    });

    const cancelSessionWarmupScheduleRule = new events.Rule(this, CANCEL_SESSION_WARMUP_EVENTBRIDGE_RULE_ID, {
      ruleName: CANCEL_SESSION_WARMUP_EVENTBRIDGE_RULE_NAME,
      description: CANCEL_SESSION_WARMUP_EVENTBRIDGE_RULE_DESCRIPTION,
      schedule: events.Schedule.rate(CANCEL_SESSION_WARMUP_EVENTBRIDGE_RULE_RATE),
    });

    cancelSessionWarmupScheduleRule.addTarget(new targets.LambdaFunction(cancelSessionLambda, {
      event: events.RuleTargetInput.fromObject({ [WARMUP_EVENT_KEY]: true }),
    }));

    cancelSessionLambda.addEnvironment(IMPORTED_CANCEL_SESSION_LAMBDA_ENV_VAR_KEY_STUDENTS_METADATA_TABLE_NAME, importedStudentsMetadataV2TableName);
    cancelSessionLambda.addEnvironment(IMPORTED_CANCEL_SESSION_LAMBDA_ENV_VAR_KEY_SESSIONS_TABLE_NAME, importedSessionsTableName);
    cancelSessionLambda.addEnvironment(IMPORTED_CANCEL_SESSION_LAMBDA_ENV_VAR_KEY_TUTORS_TABLE_NAME, importedTutorsV2TableName);
    cancelSessionLambda.addEnvironment(IMPORTED_CANCEL_SESSION_LAMBDA_ENV_VAR_KEY_TUTORS_METADATA_TABLE_NAME, importedTutorsMetadataV2TableName);
    cancelSessionLambda.addEnvironment(CANCEL_SESSION_LAMBDA_ENV_VAR_KEY_SESSION_CANCELLATIONS_TABLE_NAME, sessionCancellationsTable.tableName);
    cancelSessionLambda.addEnvironment(CANCEL_SESSION_LAMBDA_ENV_VAR_KEY_SESSIONS_SUMMARY_UTC_START_INDEX_NAME, IMPORTED_SESSIONS_SUMMARY_UTC_START_INDEX_NAME);
    cancelSessionLambda.addEnvironment(CANCEL_SESSION_LAMBDA_ENV_VAR_KEY_GOOGLE_CREDENTIALS_SECRET_NAME, GOOGLE_CREDENTIALS_SECRET_NAME);
    cancelSessionLambda.addEnvironment(CANCEL_SESSION_LAMBDA_ENV_VAR_KEY_TWILIO_MESSAGING_CREDENTIALS_SECRET_NAME, TWILIO_MESSAGING_CREDENTIALS_SECRET_NAME);
    cancelSessionLambda.addEnvironment(CANCEL_SESSION_LAMBDA_ENV_VAR_KEY_DISCORD_SECRETS_ARN, discordSecretsArn);

    cancelSessionLambda.addToRolePolicy(new iam.PolicyStatement({
      actions: ['dynamodb:Scan'],
      resources: [studentsMetadataV2TableArn]
    }));

    cancelSessionLambda.addToRolePolicy(new iam.PolicyStatement({
      actions: ['dynamodb:GetItem', 'dynamodb:UpdateItem'],
      resources: [studentsMetadataV2TableArn],
      conditions: {
        'ForAllValues:StringEquals': { 'dynamodb:Attributes': CANCEL_SESSION_LAMBDA_WRITABLE_STUDENT_METADATA_ATTRIBUTES },
        StringEqualsIfExists: { 'dynamodb:Select': 'SPECIFIC_ATTRIBUTES', 'dynamodb:ReturnValues': CANCEL_SESSION_LAMBDA_ALLOWED_RETURN_VALUES },
      }
    }));

    cancelSessionLambda.addToRolePolicy(new iam.PolicyStatement({
      actions: ['dynamodb:Query'],
      resources: [`${sessionsTableArn}/index/${IMPORTED_SESSIONS_SUMMARY_UTC_START_INDEX_NAME}`]
    }));

    cancelSessionLambda.addToRolePolicy(new iam.PolicyStatement({
      actions: ['dynamodb:GetItem'],
      resources: [tutorsV2TableArn],
      conditions: {
        'ForAllValues:StringEquals': { 'dynamodb:Attributes': CANCEL_SESSION_LAMBDA_READABLE_TUTOR_ATTRIBUTES },
        StringEqualsIfExists: { 'dynamodb:Select': 'SPECIFIC_ATTRIBUTES' },
      }
    }));

    cancelSessionLambda.addToRolePolicy(new iam.PolicyStatement({
      actions: ['dynamodb:GetItem'],
      resources: [tutorsMetadataV2TableArn],
      conditions: {
        'ForAllValues:StringEquals': { 'dynamodb:Attributes': CANCEL_SESSION_LAMBDA_READABLE_TUTOR_METADATA_ATTRIBUTES },
        StringEqualsIfExists: { 'dynamodb:Select': 'SPECIFIC_ATTRIBUTES' },
      }
    }));

    cancelSessionLambda.addToRolePolicy(new iam.PolicyStatement({
      actions: ['dynamodb:GetItem', 'dynamodb:PutItem', 'dynamodb:DeleteItem'],
      resources: [sessionCancellationsTable.tableArn]
    }));

    googleCredentialsSecret.grantRead(cancelSessionLambda);
    twilioMessagingCredentialsSecret.grantRead(cancelSessionLambda);

    cancelSessionLambda.addToRolePolicy(new iam.PolicyStatement({
      actions: ['secretsmanager:GetSecretValue'],
      resources: [discordSecretsArn]
    }));

    cancelSessionLambda.addToRolePolicy(new iam.PolicyStatement({
      actions: ['cloudwatch:PutMetricData'],
      resources: ['*'],
      conditions: {
        StringEquals: { 'cloudwatch:namespace': METRICS_NAMESPACE }
      }
    }));

    const loginResource = api.root.addResource(WEB_APP_API_LOGIN_PATH);
    loginResource.addResource(WEB_APP_API_LOGIN_CODE_PATH).addMethod('POST', new apigateway.LambdaIntegration(sendLoginCodeLambda));
    loginResource.addResource(WEB_APP_API_LOGIN_VERIFY_PATH).addMethod('POST', new apigateway.LambdaIntegration(verifyLoginCodeLambda));
    loginResource.addResource(WEB_APP_API_LOGIN_REFRESH_PATH).addMethod('POST', new apigateway.LambdaIntegration(refreshLoginLambda));
    api.root.addResource(WEB_APP_API_LOGOUT_PATH).addMethod('POST', new apigateway.LambdaIntegration(logoutLambda));

    const apiCognitoAuthorizer = new apigateway.CognitoUserPoolsAuthorizer(this, WEB_APP_API_COGNITO_AUTHORIZER_ID, {
      authorizerName: WEB_APP_API_COGNITO_AUTHORIZER_NAME,
      cognitoUserPools: [userPool],
    });

    const studentsApiMethodOptions: apigateway.MethodOptions = {
      authorizer: apiCognitoAuthorizer,
      authorizationType: apigateway.AuthorizationType.COGNITO,
    };

    const studentsResource = api.root.addResource(WEB_APP_API_STUDENTS_PATH);
    studentsResource.addMethod('GET', new apigateway.LambdaIntegration(studentsApiLambda), studentsApiMethodOptions);
    const studentResource = studentsResource.addResource(WEB_APP_API_STUDENT_NAME_PATH);
    const studentSessionsResource = studentResource.addResource(WEB_APP_API_SESSIONS_PATH);
    studentSessionsResource.addResource(WEB_APP_API_UPCOMING_PATH).addMethod('GET', new apigateway.LambdaIntegration(studentsApiLambda), studentsApiMethodOptions);
    studentSessionsResource.addResource(WEB_APP_API_HISTORY_PATH).addMethod('GET', new apigateway.LambdaIntegration(studentsApiLambda), studentsApiMethodOptions);
    studentSessionsResource.addResource(WEB_APP_API_SESSION_ID_PATH).addResource(WEB_APP_API_CANCEL_PATH).addMethod('POST', new apigateway.LambdaIntegration(cancelSessionLambda), studentsApiMethodOptions);
    studentResource.addResource(WEB_APP_API_PAYMENTS_PATH).addMethod('GET', new apigateway.LambdaIntegration(studentsApiLambda), studentsApiMethodOptions);

    if (props.webAppEnabled) {
      const apiWebAcl = new wafv2.CfnWebACL(this, WEB_APP_API_WEB_ACL_ID, {
        name: WEB_APP_API_WEB_ACL_NAME,
        scope: 'REGIONAL',
        defaultAction: { block: {} },
        visibilityConfig: {
          cloudWatchMetricsEnabled: true,
          metricName: WEB_APP_API_WEB_ACL_METRIC_NAME,
          sampledRequestsEnabled: true,
        },
        rules: [
          {
            name: WEB_APP_API_WEB_ACL_ORIGIN_VERIFY_RULE_NAME,
            priority: 0,
            action: { allow: {} },
            statement: {
              byteMatchStatement: {
                fieldToMatch: { singleHeader: { Name: ORIGIN_VERIFY_HEADER_NAME } },
                positionalConstraint: 'EXACTLY',
                searchString: originVerifySecretValue,
                textTransformations: [{ priority: 0, type: 'NONE' }],
              },
            },
            visibilityConfig: {
              cloudWatchMetricsEnabled: true,
              metricName: WEB_APP_API_WEB_ACL_ORIGIN_VERIFY_RULE_METRIC_NAME,
              sampledRequestsEnabled: true,
            },
          },
        ],
      });
      apiWebAcl.node.addDependency(frontendDistribution);

      const apiWebAclAssociation = new wafv2.CfnWebACLAssociation(this, WEB_APP_API_WEB_ACL_ASSOCIATION_ID, {
        resourceArn: api.deploymentStage.stageArn,
        webAclArn: apiWebAcl.attrArn,
      });
      frontendPlanSubscription.addDependency(apiWebAclAssociation);
    }

    const alarmTopic = new sns.Topic(this, ALARM_SNS_TOPIC_ID, {
      topicName: ALARM_SNS_TOPIC_NAME,
    });

    const alarmNotifierLambda = new python.PythonFunction(this, ALARM_NOTIFIER_LAMBDA_ID, {
      functionName: ALARM_NOTIFIER_LAMBDA_NAME,
      runtime: ALARM_NOTIFIER_LAMBDA_RUNTIME,
      entry: ALARM_NOTIFIER_LAMBDA_ENTRY,
      handler: ALARM_NOTIFIER_LAMBDA_HANDLER,
      timeout: ALARM_NOTIFIER_LAMBDA_TIMEOUT,
      memorySize: ALARM_NOTIFIER_LAMBDA_MEMORY_SIZE,
      logRetention: LAMBDA_LOG_RETENTION,
      bundling: { assetExcludes: ALARM_NOTIFIER_LAMBDA_BUNDLING_ASSET_EXCLUDES },
    });

    alarmNotifierLambda.addEnvironment(ALARM_NOTIFIER_LAMBDA_ENV_VAR_KEY_DISCORD_SECRETS_ARN, discordSecretsArn);

    alarmNotifierLambda.addToRolePolicy(new iam.PolicyStatement({
      actions: ['secretsmanager:GetSecretValue'],
      resources: [discordSecretsArn]
    }));

    const alarmNotifierDlq = new sqs.Queue(this, ALARM_NOTIFIER_DLQ_ID, {
      queueName: ALARM_NOTIFIER_DLQ_NAME,
      retentionPeriod: ALARM_NOTIFIER_DLQ_RETENTION_PERIOD,
    });

    alarmTopic.addSubscription(new sns_subscriptions.LambdaSubscription(alarmNotifierLambda, {
      deadLetterQueue: alarmNotifierDlq,
    }));

    const numberLockedAlarm = new cloudwatch.Alarm(this, ALARM_NUMBER_LOCKED_ID, {
      alarmName: ALARM_NUMBER_LOCKED_NAME,
      alarmDescription: ALARM_NUMBER_LOCKED_DESCRIPTION,
      metric: new cloudwatch.Metric({
        namespace: METRICS_NAMESPACE,
        metricName: METRIC_CATEGORY_LOGIN_SECURITY,
        dimensionsMap: { Reason: METRIC_REASON_NUMBER_LOCKED },
        statistic: 'Sum',
        period: ALARM_NUMBER_LOCKED_PERIOD,
      }),
      threshold: ALARM_NUMBER_LOCKED_THRESHOLD,
      evaluationPeriods: 1,
      comparisonOperator: cloudwatch.ComparisonOperator.GREATER_THAN_OR_EQUAL_TO_THRESHOLD,
      treatMissingData: cloudwatch.TreatMissingData.NOT_BREACHING,
    });
    numberLockedAlarm.addAlarmAction(new cloudwatch_actions.SnsAction(alarmTopic));

    const codeRejectedSpikeAlarm = new cloudwatch.Alarm(this, ALARM_CODE_REJECTED_SPIKE_ID, {
      alarmName: ALARM_CODE_REJECTED_SPIKE_NAME,
      alarmDescription: ALARM_CODE_REJECTED_SPIKE_DESCRIPTION,
      metric: new cloudwatch.Metric({
        namespace: METRICS_NAMESPACE,
        metricName: METRIC_CATEGORY_LOGIN_SECURITY,
        dimensionsMap: { Reason: METRIC_REASON_CODE_REJECTED },
        statistic: 'Sum',
        period: ALARM_CODE_REJECTED_SPIKE_PERIOD,
      }),
      threshold: ALARM_CODE_REJECTED_SPIKE_THRESHOLD,
      evaluationPeriods: 1,
      comparisonOperator: cloudwatch.ComparisonOperator.GREATER_THAN_THRESHOLD,
      treatMissingData: cloudwatch.TreatMissingData.NOT_BREACHING,
    });
    codeRejectedSpikeAlarm.addAlarmAction(new cloudwatch_actions.SnsAction(alarmTopic));

    const turnstileRejectedSpikeAlarm = new cloudwatch.Alarm(this, ALARM_TURNSTILE_REJECTED_SPIKE_ID, {
      alarmName: ALARM_TURNSTILE_REJECTED_SPIKE_NAME,
      alarmDescription: ALARM_TURNSTILE_REJECTED_SPIKE_DESCRIPTION,
      metric: new cloudwatch.Metric({
        namespace: METRICS_NAMESPACE,
        metricName: METRIC_CATEGORY_LOGIN_SECURITY,
        dimensionsMap: { Reason: METRIC_REASON_TURNSTILE_REJECTED },
        statistic: 'Sum',
        period: ALARM_TURNSTILE_REJECTED_SPIKE_PERIOD,
      }),
      threshold: ALARM_TURNSTILE_REJECTED_SPIKE_THRESHOLD,
      evaluationPeriods: 1,
      comparisonOperator: cloudwatch.ComparisonOperator.GREATER_THAN_THRESHOLD,
      treatMissingData: cloudwatch.TreatMissingData.NOT_BREACHING,
    });
    turnstileRejectedSpikeAlarm.addAlarmAction(new cloudwatch_actions.SnsAction(alarmTopic));

    const cancelSessionLambdaErrorsAlarm = new cloudwatch.Alarm(this, ALARM_CANCEL_SESSION_LAMBDA_ERRORS_ID, {
      alarmName: ALARM_CANCEL_SESSION_LAMBDA_ERRORS_NAME,
      alarmDescription: ALARM_CANCEL_SESSION_LAMBDA_ERRORS_DESCRIPTION,
      metric: cancelSessionLambda.metricErrors({
        statistic: 'Sum',
        period: ALARM_CANCEL_SESSION_LAMBDA_ERRORS_PERIOD,
      }),
      threshold: ALARM_CANCEL_SESSION_LAMBDA_ERRORS_THRESHOLD,
      evaluationPeriods: 1,
      comparisonOperator: cloudwatch.ComparisonOperator.GREATER_THAN_OR_EQUAL_TO_THRESHOLD,
      treatMissingData: cloudwatch.TreatMissingData.NOT_BREACHING,
    });
    cancelSessionLambdaErrorsAlarm.addAlarmAction(new cloudwatch_actions.SnsAction(alarmTopic));

    for (const lambdaName of ALARM_FAILURES_LAMBDA_NAMES) {
      const failuresAlarm = new cloudwatch.Alarm(this, `${lambdaName}-FailuresAlarm`, {
        alarmName: lambdaName,
        alarmDescription: ALARM_FAILURES_DESCRIPTION,
        metric: new cloudwatch.Metric({
          namespace: METRICS_NAMESPACE,
          metricName: METRIC_FAILURES,
          dimensionsMap: { FunctionName: lambdaName },
          statistic: 'Sum',
          period: ALARM_FAILURES_PERIOD,
        }),
        threshold: ALARM_FAILURES_THRESHOLD,
        evaluationPeriods: 1,
        comparisonOperator: cloudwatch.ComparisonOperator.GREATER_THAN_OR_EQUAL_TO_THRESHOLD,
        treatMissingData: cloudwatch.TreatMissingData.NOT_BREACHING,
      });
      failuresAlarm.addAlarmAction(new cloudwatch_actions.SnsAction(alarmTopic));
    }

    new cdk.CfnOutput(this, CFN_OUTPUT_FRONTEND_URL_ID, {
      value: frontendUrl,
      description: CFN_OUTPUT_FRONTEND_URL_DESCRIPTION
    });

    new cdk.CfnOutput(this, CFN_OUTPUT_FRONTEND_DISTRIBUTION_DOMAIN_NAME_ID, {
      value: frontendDistribution.distributionDomainName,
      description: CFN_OUTPUT_FRONTEND_DISTRIBUTION_DOMAIN_NAME_DESCRIPTION
    });

    new cdk.CfnOutput(this, CFN_OUTPUT_API_URL_ID, {
      value: api.url,
      description: CFN_OUTPUT_API_URL_DESCRIPTION
    });
  }
}
