import * as lambda from "aws-cdk-lib/aws-lambda";
import * as cdk from "aws-cdk-lib";
import * as logs from "aws-cdk-lib/aws-logs";
import * as cognito from "aws-cdk-lib/aws-cognito";

export const BETA_WEB_APP_ENABLED = false;

export const FRONTEND_BUCKET_NAME = 'mathpracs-web-app-frontend';
export const FRONTEND_BUCKET_ID = 'FrontendBucket';

export const FRONTEND_DISTRIBUTION_ID = 'FrontendDistribution';
export const FRONTEND_DOMAIN_NAMES_BY_ACCOUNT: Record<string, string> = {
  '655383751455': 'beta.app.mathpracs.com',
  '786802935034': 'app.mathpracs.com',
};
export const FRONTEND_CERTIFICATE_ID = 'FrontendCertificate';
export const FRONTEND_REQUEST_FUNCTION_ID = 'FrontendRequestFunction';
export const FRONTEND_REQUEST_FUNCTION_NAME = 'mathpracs-web-app-frontend-request';
export const FRONTEND_INDEX_PAGE_PATH = '/index.html';
export const FRONTEND_API_PATH_PATTERN = '/api/*';
export const FRONTEND_API_PATH_PREFIX = '/api';
export const FRONTEND_API_REQUEST_FUNCTION_ID = 'FrontendApiRequestFunction';
export const FRONTEND_API_REQUEST_FUNCTION_NAME = 'mathpracs-web-app-frontend-api-request';
export const ID_TOKEN_COOKIE_NAME = '__Host-id_token';

export const FRONTEND_DEPLOYMENT_ID = 'FrontendDeployment';
export const FRONTEND_DEPLOYMENT_SOURCE = '../MathPracsWebApp/frontend/dist';
export const FRONTEND_CONFIG_FILE_NAME = 'config.json';

export const FRONTEND_RESPONSE_HEADERS_POLICY_NAME = 'mathpracs-web-app-frontend-security-headers';
export const FRONTEND_RESPONSE_HEADERS_POLICY_ID = 'FrontendResponseHeadersPolicy';
export const API_RESPONSE_HEADERS_POLICY_NAME = 'mathpracs-web-app-api-security-headers';
export const API_RESPONSE_HEADERS_POLICY_ID = 'ApiResponseHeadersPolicy';
export const API_CONTENT_SECURITY_POLICY = "default-src 'none'; frame-ancestors 'none'";
export const API_CACHE_CONTROL = 'no-store';
export const API_ALLOWED_POST_CONTENT_TYPE = 'application/json';
export const FRONTEND_STRICT_TRANSPORT_SECURITY_MAX_AGE = cdk.Duration.days(365);
export const FRONTEND_CONTENT_SECURITY_POLICY_DIRECTIVES = [
  "default-src 'self'",
  "script-src 'self' https://challenges.cloudflare.com",
  "frame-src https://challenges.cloudflare.com",
  "style-src 'self' 'unsafe-inline'",
  "font-src 'self'",
  "img-src 'self' data:",
  "frame-ancestors 'self'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
];

export const CFN_OUTPUT_FRONTEND_URL_ID = 'FrontendUrl';
export const CFN_OUTPUT_FRONTEND_URL_DESCRIPTION = 'URL of the web app';
export const CFN_OUTPUT_FRONTEND_DISTRIBUTION_DOMAIN_NAME_ID = 'FrontendDistributionDomainName';
export const CFN_OUTPUT_FRONTEND_DISTRIBUTION_DOMAIN_NAME_DESCRIPTION = 'CloudFront address that the web app domain is a CNAME of in Hostinger';

export const TWILIO_CREDENTIALS_SECRET_NAME = 'mathpracs-web-app-twilio-credentials';
export const TWILIO_CREDENTIALS_SECRET_ID = 'TwilioCredentialsSecret';

export const TWILIO_MESSAGING_CREDENTIALS_SECRET_NAME = 'mathpracs-web-app-twilio-messaging-credentials';
export const TWILIO_MESSAGING_CREDENTIALS_SECRET_ID = 'TwilioMessagingCredentialsSecret';
export const TWILIO_MESSAGING_CREDENTIALS_SECRET_DESCRIPTION = 'Twilio Restricted API key (sending texts only) and the MathPracs Twilio number for the web app';
export const TWILIO_MESSAGING_CREDENTIALS_SECRET_PLACEHOLDER = 'placeholder';
export const TWILIO_MESSAGING_CREDENTIALS_SECRET_KEY_ACCOUNT_SID = 'twilioAccountSid';
export const TWILIO_MESSAGING_CREDENTIALS_SECRET_KEY_API_KEY_SID = 'twilioApiKeySid';
export const TWILIO_MESSAGING_CREDENTIALS_SECRET_KEY_API_KEY_SECRET = 'twilioApiKeySecret';
export const TWILIO_MESSAGING_CREDENTIALS_SECRET_KEY_PHONE_NUMBER = 'twilioPhoneNumber';

export const TURNSTILE_CREDENTIALS_SECRET_NAME = 'mathpracs-web-app-turnstile-credentials-cdk';
export const TURNSTILE_CREDENTIALS_SECRET_ID = 'TurnstileCredentialsSecret';
export const TURNSTILE_CREDENTIALS_SECRET_DESCRIPTION = 'Cloudflare Turnstile secret key for the web app login page';
export const TURNSTILE_CREDENTIALS_SECRET_PLACEHOLDER = 'placeholder';
export const TURNSTILE_CREDENTIALS_SECRET_KEY_SECRET_KEY = 'turnstileSecretKey';
export const TURNSTILE_SITE_KEYS_BY_ACCOUNT: Record<string, string> = {
  '655383751455': '0x4AAAAAAGurEaWZptpIliWU',
  '786802935034': '0x4AAAAAAGurNKJKMQk_CwcN',
};

export const LOGIN_ATTEMPTS_TABLE_NAME = 'mathpracs-web-app-login-attempts';
export const LOGIN_ATTEMPTS_TABLE_TIME_TO_LIVE_ATTRIBUTE = 'expiresAt';
export const LOGIN_ATTEMPTS_TABLE_ID = 'LoginAttemptsTable';

export const SESSION_CANCELLATIONS_TABLE_NAME = 'mathpracs-web-app-session-cancellations';
export const SESSION_CANCELLATIONS_TABLE_ID = 'SessionCancellationsTable';
export const SESSION_CANCELLATIONS_TABLE_PARTITION_KEY = 'studentName';
export const SESSION_CANCELLATIONS_TABLE_SORT_KEY = 'sessionId';

export const GOOGLE_CREDENTIALS_SECRET_NAME = 'mathpracs-web-app-google-credentials-cdk';
export const GOOGLE_CREDENTIALS_SECRET_ID = 'GoogleCredentialsSecret';
export const GOOGLE_CREDENTIALS_SECRET_DESCRIPTION = 'Google OAuth login (calendar.events only) for the web app';
export const GOOGLE_CREDENTIALS_SECRET_PLACEHOLDER = 'placeholder';
export const GOOGLE_CREDENTIALS_SECRET_KEY_CLIENT_ID = 'client_id';
export const GOOGLE_CREDENTIALS_SECRET_KEY_CLIENT_SECRET = 'client_secret';
export const GOOGLE_CREDENTIALS_SECRET_KEY_REFRESH_TOKEN = 'refresh_token';

export const USER_POOL_NAME = 'mathpracs-web-app-users';
export const USER_POOL_ID = 'UserPool';
export const USER_POOL_FEATURE_PLAN = cognito.FeaturePlan.LITE;

export const USER_POOL_CLIENT_NAME = 'mathpracs-web-app-client';
export const USER_POOL_CLIENT_ID = 'UserPoolClient';
export const USER_POOL_CLIENT_SECRET_ARN_ATTRIBUTE = 'ClientSecretArn';
export const USER_POOL_CLIENT_PUBLISH_SECRETS_IN_SECRETS_MANAGER_PROPERTY = 'PublishSecretsInAWSSecretsManager';
export const USER_POOL_CLIENT_ID_TOKEN_VALIDITY = cdk.Duration.minutes(5);
export const USER_POOL_CLIENT_ACCESS_TOKEN_VALIDITY = cdk.Duration.hours(1);
export const USER_POOL_CLIENT_REFRESH_TOKEN_VALIDITY = cdk.Duration.days(14);

export const VERIFY_SERVICE_SETUP_LAMBDA_NAME = 'mathpracs-web-app-verify-service-setup';
export const VERIFY_SERVICE_SETUP_LAMBDA_ID = 'VerifyServiceSetupFunction';
export const VERIFY_SERVICE_SETUP_LAMBDA_RUNTIME = lambda.Runtime.PYTHON_3_10;
export const VERIFY_SERVICE_SETUP_LAMBDA_ENTRY = '../MathPracsWebApp/backend/verify_service_setup';
export const VERIFY_SERVICE_SETUP_LAMBDA_HANDLER = 'lambda_handler';
export const VERIFY_SERVICE_SETUP_LAMBDA_TIMEOUT = cdk.Duration.minutes(1);
export const VERIFY_SERVICE_SETUP_LAMBDA_MEMORY_SIZE = 256;
export const VERIFY_SERVICE_SETUP_LAMBDA_BUNDLING_ASSET_EXCLUDES = ['tests', 'pytest.ini', '.venv', '.pytest_cache', 'requirements.in', 'requirements-dev.in', 'requirements-dev.txt'];
export const VERIFY_SERVICE_SETUP_LAMBDA_ENV_VAR_KEY_TWILIO_CREDENTIALS_SECRET_NAME = 'TWILIO_CREDENTIALS_SECRET_NAME';

export const VERIFY_SERVICE_PROVIDER_ID = 'VerifyServiceProvider';

export const VERIFY_SERVICE_ID = 'VerifyService';
export const VERIFY_SERVICE_PROPERTY_FRIENDLY_NAME = 'FriendlyName';
export const VERIFY_SERVICE_PROPERTY_CODE_LENGTH = 'CodeLength';
export const VERIFY_SERVICE_PROPERTY_DO_NOT_SHARE_WARNING_ENABLED = 'DoNotShareWarningEnabled';
export const VERIFY_SERVICE_PROPERTY_RATE_LIMIT_UNIQUE_NAME = 'RateLimitUniqueName';
export const VERIFY_SERVICE_PROPERTY_RATE_LIMIT_DESCRIPTION = 'RateLimitDescription';
export const VERIFY_SERVICE_PROPERTY_RATE_LIMIT_MAX = 'RateLimitMax';
export const VERIFY_SERVICE_PROPERTY_RATE_LIMIT_INTERVAL_SECONDS = 'RateLimitIntervalSeconds';
export const VERIFY_SERVICE_FRIENDLY_NAME = 'MathPracs';
export const VERIFY_SERVICE_CODE_LENGTH = 6;
export const VERIFY_SERVICE_DO_NOT_SHARE_WARNING_ENABLED = false;
export const VERIFY_SERVICE_RATE_LIMIT_UNIQUE_NAME = 'phone_number';
export const VERIFY_SERVICE_RATE_LIMIT_DESCRIPTION = 'Login codes sent per phone number';
export const VERIFY_SERVICE_RATE_LIMIT_MAX = 10;
export const VERIFY_SERVICE_RATE_LIMIT_INTERVAL = cdk.Duration.days(1);

export const AUTH_CHALLENGE_LAMBDA_NAME = 'mathpracs-web-app-auth-challenge';
export const AUTH_CHALLENGE_LAMBDA_ID = 'AuthChallengeFunction';
export const AUTH_CHALLENGE_LAMBDA_RUNTIME = lambda.Runtime.PYTHON_3_10;
export const AUTH_CHALLENGE_LAMBDA_ENTRY = '../MathPracsWebApp/backend/auth_challenge';
export const AUTH_CHALLENGE_LAMBDA_HANDLER = 'lambda_handler';
export const AUTH_CHALLENGE_LAMBDA_TIMEOUT = cdk.Duration.seconds(5);
export const AUTH_CHALLENGE_LAMBDA_MEMORY_SIZE = 256;
export const AUTH_CHALLENGE_LAMBDA_BUNDLING_ASSET_EXCLUDES = ['tests', 'pytest.ini', '.venv', '.pytest_cache', 'requirements.in', 'requirements-dev.in', 'requirements-dev.txt'];
export const AUTH_CHALLENGE_WARMUP_EVENTBRIDGE_RULE_NAME = 'mathpracs-web-app-auth-challenge-warmup-schedule';
export const AUTH_CHALLENGE_WARMUP_EVENTBRIDGE_RULE_ID = 'AuthChallengeWarmupSchedule';
export const AUTH_CHALLENGE_WARMUP_EVENTBRIDGE_RULE_DESCRIPTION = 'Invokes the auth challenge Lambda every minute to keep it warm';
export const AUTH_CHALLENGE_WARMUP_EVENTBRIDGE_RULE_RATE = cdk.Duration.minutes(1);
export const AUTH_CHALLENGE_LAMBDA_ENV_VAR_KEY_TWILIO_CREDENTIALS_SECRET_NAME = 'TWILIO_CREDENTIALS_SECRET_NAME';
export const AUTH_CHALLENGE_LAMBDA_ENV_VAR_KEY_VERIFY_SERVICE_SID = 'VERIFY_SERVICE_SID';

export const SEND_LOGIN_CODE_LAMBDA_NAME = 'mathpracs-web-app-send-login-code';
export const SEND_LOGIN_CODE_LAMBDA_ID = 'SendLoginCodeFunction';
export const SEND_LOGIN_CODE_LAMBDA_RUNTIME = lambda.Runtime.PYTHON_3_10;
export const SEND_LOGIN_CODE_LAMBDA_ENTRY = '../MathPracsWebApp/backend/send_login_code';
export const SEND_LOGIN_CODE_LAMBDA_HANDLER = 'lambda_handler';
export const SEND_LOGIN_CODE_LAMBDA_TIMEOUT = cdk.Duration.seconds(10);
export const SEND_LOGIN_CODE_LAMBDA_MEMORY_SIZE = 256;
export const SEND_LOGIN_CODE_LAMBDA_BUNDLING_ASSET_EXCLUDES = ['tests', 'pytest.ini', '.venv', '.pytest_cache', 'requirements.in', 'requirements-dev.in', 'requirements-dev.txt'];
export const SEND_LOGIN_CODE_WARMUP_EVENTBRIDGE_RULE_NAME = 'mathpracs-web-app-send-login-code-warmup-schedule';
export const SEND_LOGIN_CODE_WARMUP_EVENTBRIDGE_RULE_ID = 'SendLoginCodeWarmupSchedule';
export const SEND_LOGIN_CODE_WARMUP_EVENTBRIDGE_RULE_DESCRIPTION = 'Invokes the send login code Lambda every minute to keep it warm';
export const SEND_LOGIN_CODE_WARMUP_EVENTBRIDGE_RULE_RATE = cdk.Duration.minutes(1);
export const SEND_LOGIN_CODE_LAMBDA_RESERVED_CONCURRENCY = 10;
export const SEND_LOGIN_CODE_LAMBDA_ENV_VAR_KEY_TWILIO_CREDENTIALS_SECRET_NAME = 'TWILIO_CREDENTIALS_SECRET_NAME';
export const SEND_LOGIN_CODE_LAMBDA_ENV_VAR_KEY_TURNSTILE_CREDENTIALS_SECRET_NAME = 'TURNSTILE_CREDENTIALS_SECRET_NAME';
export const SEND_LOGIN_CODE_LAMBDA_ENV_VAR_KEY_VERIFY_SERVICE_SID = 'VERIFY_SERVICE_SID';
export const SEND_LOGIN_CODE_LAMBDA_ENV_VAR_KEY_VERIFY_RATE_LIMIT_UNIQUE_NAME = 'VERIFY_RATE_LIMIT_UNIQUE_NAME';
export const SEND_LOGIN_CODE_LAMBDA_ENV_VAR_KEY_LOGIN_ATTEMPTS_TABLE_NAME = 'LOGIN_ATTEMPTS_TABLE_NAME';
export const IMPORTED_SEND_LOGIN_CODE_LAMBDA_ENV_VAR_KEY_STUDENTS_METADATA_TABLE_NAME = 'STUDENTS_METADATA_TABLE_NAME';

export const VERIFY_LOGIN_CODE_LAMBDA_NAME = 'mathpracs-web-app-verify-login-code';
export const VERIFY_LOGIN_CODE_LAMBDA_ID = 'VerifyLoginCodeFunction';
export const VERIFY_LOGIN_CODE_LAMBDA_RUNTIME = lambda.Runtime.PYTHON_3_10;
export const VERIFY_LOGIN_CODE_LAMBDA_ENTRY = '../MathPracsWebApp/backend/verify_login_code';
export const VERIFY_LOGIN_CODE_LAMBDA_HANDLER = 'lambda_handler';
export const VERIFY_LOGIN_CODE_LAMBDA_TIMEOUT = cdk.Duration.seconds(10);
export const VERIFY_LOGIN_CODE_LAMBDA_MEMORY_SIZE = 256;
export const VERIFY_LOGIN_CODE_LAMBDA_BUNDLING_ASSET_EXCLUDES = ['tests', 'pytest.ini', '.venv', '.pytest_cache', 'requirements.in', 'requirements-dev.in', 'requirements-dev.txt'];
export const VERIFY_LOGIN_CODE_WARMUP_EVENTBRIDGE_RULE_NAME = 'mathpracs-web-app-verify-login-code-warmup-schedule';
export const VERIFY_LOGIN_CODE_WARMUP_EVENTBRIDGE_RULE_ID = 'VerifyLoginCodeWarmupSchedule';
export const VERIFY_LOGIN_CODE_WARMUP_EVENTBRIDGE_RULE_DESCRIPTION = 'Invokes the verify login code Lambda every minute to keep it warm';
export const VERIFY_LOGIN_CODE_WARMUP_EVENTBRIDGE_RULE_RATE = cdk.Duration.minutes(1);
export const VERIFY_LOGIN_CODE_LAMBDA_RESERVED_CONCURRENCY = 10;
export const VERIFY_LOGIN_CODE_LAMBDA_ENV_VAR_KEY_USER_POOL_ID = 'USER_POOL_ID';
export const VERIFY_LOGIN_CODE_LAMBDA_ENV_VAR_KEY_USER_POOL_CLIENT_ID = 'USER_POOL_CLIENT_ID';
export const VERIFY_LOGIN_CODE_LAMBDA_ENV_VAR_KEY_USER_POOL_CLIENT_SECRET_ARN = 'USER_POOL_CLIENT_SECRET_ARN';
export const VERIFY_LOGIN_CODE_LAMBDA_ENV_VAR_KEY_LOGIN_ATTEMPTS_TABLE_NAME = 'LOGIN_ATTEMPTS_TABLE_NAME';
export const IMPORTED_VERIFY_LOGIN_CODE_LAMBDA_ENV_VAR_KEY_STUDENTS_METADATA_TABLE_NAME = 'STUDENTS_METADATA_TABLE_NAME';

export const REFRESH_LOGIN_LAMBDA_NAME = 'mathpracs-web-app-refresh-login';
export const REFRESH_LOGIN_LAMBDA_ID = 'RefreshLoginFunction';
export const REFRESH_LOGIN_LAMBDA_RUNTIME = lambda.Runtime.PYTHON_3_10;
export const REFRESH_LOGIN_LAMBDA_ENTRY = '../MathPracsWebApp/backend/refresh_login';
export const REFRESH_LOGIN_LAMBDA_HANDLER = 'lambda_handler';
export const REFRESH_LOGIN_LAMBDA_TIMEOUT = cdk.Duration.seconds(10);
export const REFRESH_LOGIN_LAMBDA_MEMORY_SIZE = 256;
export const REFRESH_LOGIN_LAMBDA_BUNDLING_ASSET_EXCLUDES = ['tests', 'pytest.ini', '.venv', '.pytest_cache', 'requirements.in', 'requirements-dev.in', 'requirements-dev.txt'];
export const REFRESH_LOGIN_LAMBDA_RESERVED_CONCURRENCY = 10;
export const REFRESH_LOGIN_LAMBDA_ENV_VAR_KEY_USER_POOL_ID = 'USER_POOL_ID';
export const REFRESH_LOGIN_LAMBDA_ENV_VAR_KEY_USER_POOL_CLIENT_ID = 'USER_POOL_CLIENT_ID';
export const REFRESH_LOGIN_LAMBDA_ENV_VAR_KEY_USER_POOL_CLIENT_SECRET_ARN = 'USER_POOL_CLIENT_SECRET_ARN';

export const LOGOUT_LAMBDA_NAME = 'mathpracs-web-app-logout';
export const LOGOUT_LAMBDA_ID = 'LogoutFunction';
export const LOGOUT_LAMBDA_RUNTIME = lambda.Runtime.PYTHON_3_10;
export const LOGOUT_LAMBDA_ENTRY = '../MathPracsWebApp/backend/logout';
export const LOGOUT_LAMBDA_HANDLER = 'lambda_handler';
export const LOGOUT_LAMBDA_TIMEOUT = cdk.Duration.seconds(10);
export const LOGOUT_LAMBDA_MEMORY_SIZE = 256;
export const LOGOUT_LAMBDA_BUNDLING_ASSET_EXCLUDES = ['tests', 'pytest.ini', '.venv', '.pytest_cache', 'requirements.in', 'requirements-dev.in', 'requirements-dev.txt'];
export const LOGOUT_LAMBDA_RESERVED_CONCURRENCY = 10;
export const LOGOUT_LAMBDA_ENV_VAR_KEY_USER_POOL_CLIENT_ID = 'USER_POOL_CLIENT_ID';
export const LOGOUT_LAMBDA_ENV_VAR_KEY_USER_POOL_CLIENT_SECRET_ARN = 'USER_POOL_CLIENT_SECRET_ARN';

export const STUDENTS_API_LAMBDA_NAME = 'mathpracs-web-app-students-api';
export const STUDENTS_API_LAMBDA_ID = 'StudentsApiFunction';
export const STUDENTS_API_LAMBDA_RUNTIME = lambda.Runtime.PYTHON_3_10;
export const STUDENTS_API_LAMBDA_ENTRY = '../MathPracsWebApp/backend/students_api';
export const STUDENTS_API_LAMBDA_HANDLER = 'lambda_handler';
export const STUDENTS_API_LAMBDA_TIMEOUT = cdk.Duration.seconds(10);
export const STUDENTS_API_LAMBDA_MEMORY_SIZE = 256;
export const STUDENTS_API_LAMBDA_RESERVED_CONCURRENCY = 10;
export const STUDENTS_API_LAMBDA_BUNDLING_ASSET_EXCLUDES = ['tests', 'pytest.ini', '.venv', '.pytest_cache', 'requirements.in', 'requirements-dev.in', 'requirements-dev.txt'];
export const STUDENTS_API_WARMUP_EVENTBRIDGE_RULE_NAME = 'mathpracs-web-app-students-api-warmup-schedule';
export const STUDENTS_API_WARMUP_EVENTBRIDGE_RULE_ID = 'StudentsApiWarmupSchedule';
export const STUDENTS_API_WARMUP_EVENTBRIDGE_RULE_DESCRIPTION = 'Invokes the students API Lambda every minute to keep it warm';
export const STUDENTS_API_WARMUP_EVENTBRIDGE_RULE_RATE = cdk.Duration.minutes(1);
export const STUDENTS_API_LAMBDA_ENV_VAR_KEY_SESSIONS_SUMMARY_UTC_START_INDEX_NAME = 'SESSIONS_SUMMARY_UTC_START_INDEX_NAME';
export const IMPORTED_STUDENTS_API_LAMBDA_ENV_VAR_KEY_STUDENTS_METADATA_TABLE_NAME = 'STUDENTS_METADATA_TABLE_NAME';
export const IMPORTED_STUDENTS_API_LAMBDA_ENV_VAR_KEY_STUDENTS_TABLE_NAME = 'STUDENTS_TABLE_NAME';
export const IMPORTED_STUDENTS_API_LAMBDA_ENV_VAR_KEY_SESSIONS_TABLE_NAME = 'SESSIONS_TABLE_NAME';
export const IMPORTED_STUDENTS_API_LAMBDA_ENV_VAR_KEY_TUTORS_TABLE_NAME = 'TUTORS_TABLE_NAME';
export const IMPORTED_STUDENTS_API_LAMBDA_ENV_VAR_KEY_TRANSACTIONS_TABLE_NAME = 'TRANSACTIONS_TABLE_NAME';
export const STUDENTS_API_LAMBDA_ENV_VAR_KEY_PAYMENT_DOC_URL_PARAMETER_PREFIX = 'PAYMENT_DOC_URL_PARAMETER_PREFIX';
export const PAYMENT_DOC_URL_PARAMETER_PREFIX = '/mathpracs/payment-doc-url/';
export const PAYMENT_DOC_URL_PARAMETER_ARN_RESOURCE_NAME = 'mathpracs/payment-doc-url/*';
export const STUDENTS_API_LAMBDA_READABLE_TUTOR_ATTRIBUTES = ['tutorId', 'tutorName'];
export const STUDENTS_API_LAMBDA_READABLE_TRANSACTION_ATTRIBUTES = ['studentName', 'transactionKey', 'transactionType', 'amount', 'timestamp', 'reason'];
export const STUDENTS_API_LAMBDA_ENV_VAR_KEY_SESSION_CANCELLATIONS_TABLE_NAME = 'SESSION_CANCELLATIONS_TABLE_NAME';
export const STUDENTS_API_LAMBDA_READABLE_SESSION_CANCELLATION_ATTRIBUTES = ['studentName', 'sessionId'];
export const IMPORTED_SESSIONS_SUMMARY_UTC_START_INDEX_NAME = 'summary-utcStart-index';

export const CANCEL_SESSION_LAMBDA_NAME = 'mathpracs-web-app-cancel-session';
export const CANCEL_SESSION_LAMBDA_ID = 'CancelSessionFunction';
export const CANCEL_SESSION_LAMBDA_RUNTIME = lambda.Runtime.PYTHON_3_10;
export const CANCEL_SESSION_LAMBDA_ENTRY = '../MathPracsWebApp/backend/cancel_session';
export const CANCEL_SESSION_LAMBDA_HANDLER = 'lambda_handler';
export const CANCEL_SESSION_LAMBDA_TIMEOUT = cdk.Duration.seconds(29);
export const CANCEL_SESSION_LAMBDA_MEMORY_SIZE = 256;
export const CANCEL_SESSION_LAMBDA_RESERVED_CONCURRENCY = 10;
export const CANCEL_SESSION_LAMBDA_BUNDLING_ASSET_EXCLUDES = ['tests', 'pytest.ini', '.venv', '.pytest_cache', 'requirements.in', 'requirements-dev.in', 'requirements-dev.txt'];
export const CANCEL_SESSION_WARMUP_EVENTBRIDGE_RULE_NAME = 'mathpracs-web-app-cancel-session-warmup-schedule';
export const CANCEL_SESSION_WARMUP_EVENTBRIDGE_RULE_ID = 'CancelSessionWarmupSchedule';
export const CANCEL_SESSION_WARMUP_EVENTBRIDGE_RULE_DESCRIPTION = 'Invokes the cancel session Lambda every minute to keep it warm';
export const CANCEL_SESSION_WARMUP_EVENTBRIDGE_RULE_RATE = cdk.Duration.minutes(1);
export const CANCEL_SESSION_LAMBDA_ENV_VAR_KEY_SESSION_CANCELLATIONS_TABLE_NAME = 'SESSION_CANCELLATIONS_TABLE_NAME';
export const CANCEL_SESSION_LAMBDA_ENV_VAR_KEY_SESSIONS_SUMMARY_UTC_START_INDEX_NAME = 'SESSIONS_SUMMARY_UTC_START_INDEX_NAME';
export const CANCEL_SESSION_LAMBDA_ENV_VAR_KEY_GOOGLE_CREDENTIALS_SECRET_NAME = 'GOOGLE_CREDENTIALS_SECRET_NAME';
export const CANCEL_SESSION_LAMBDA_ENV_VAR_KEY_TWILIO_MESSAGING_CREDENTIALS_SECRET_NAME = 'TWILIO_MESSAGING_CREDENTIALS_SECRET_NAME';
export const CANCEL_SESSION_LAMBDA_ENV_VAR_KEY_DISCORD_SECRETS_ARN = 'DISCORD_SECRETS_ARN';
export const IMPORTED_CANCEL_SESSION_LAMBDA_ENV_VAR_KEY_STUDENTS_METADATA_TABLE_NAME = 'STUDENTS_METADATA_TABLE_NAME';
export const IMPORTED_CANCEL_SESSION_LAMBDA_ENV_VAR_KEY_SESSIONS_TABLE_NAME = 'SESSIONS_TABLE_NAME';
export const IMPORTED_CANCEL_SESSION_LAMBDA_ENV_VAR_KEY_TUTORS_TABLE_NAME = 'TUTORS_TABLE_NAME';
export const IMPORTED_CANCEL_SESSION_LAMBDA_ENV_VAR_KEY_TUTORS_METADATA_TABLE_NAME = 'TUTORS_METADATA_TABLE_NAME';
export const CANCEL_SESSION_LAMBDA_WRITABLE_STUDENT_METADATA_ATTRIBUTES = ['studentName', 'lateCancellationsUsed'];
export const CANCEL_SESSION_LAMBDA_READABLE_TUTOR_ATTRIBUTES = ['tutorId', 'tutorName', 'calendarId', 'sessionRemindersDiscordChannelId'];
export const CANCEL_SESSION_LAMBDA_READABLE_TUTOR_METADATA_ATTRIBUTES = ['tutorId', 'tutorTimezone', 'discordUserId'];
export const CANCEL_SESSION_LAMBDA_ALLOWED_RETURN_VALUES = ['NONE', 'UPDATED_OLD', 'UPDATED_NEW'];

export const WEB_APP_API_NAME = 'MathPracs Web App API';
export const WEB_APP_API_ID = 'WebAppApi';
export const WEB_APP_API_DESCRIPTION = 'API for the MathPracs web app';
export const WEB_APP_API_THROTTLING_RATE_LIMIT = 10;
export const WEB_APP_API_THROTTLING_BURST_LIMIT = 20;
export const WEB_APP_API_LOGIN_PATH = 'login';
export const WEB_APP_API_LOGIN_CODE_PATH = 'code';
export const WEB_APP_API_LOGIN_VERIFY_PATH = 'verify';
export const WEB_APP_API_LOGIN_REFRESH_PATH = 'refresh';
export const WEB_APP_API_LOGOUT_PATH = 'logout';
export const WEB_APP_API_STUDENTS_PATH = 'students';
export const WEB_APP_API_STUDENT_NAME_PATH = '{studentName}';
export const WEB_APP_API_SESSIONS_PATH = 'sessions';
export const WEB_APP_API_UPCOMING_PATH = 'upcoming';
export const WEB_APP_API_HISTORY_PATH = 'history';
export const WEB_APP_API_PAYMENTS_PATH = 'payments';
export const WEB_APP_API_SESSION_ID_PATH = '{sessionId}';
export const WEB_APP_API_CANCEL_PATH = 'cancel';
export const WEB_APP_API_COGNITO_AUTHORIZER_NAME = 'mathpracs-web-app-cognito-authorizer';
export const WEB_APP_API_COGNITO_AUTHORIZER_ID = 'WebAppApiCognitoAuthorizer';

export const WEB_APP_API_WEB_ACL_NAME = 'mathpracs-web-app-api-web-acl';
export const WEB_APP_API_WEB_ACL_ID = 'WebAppApiWebAcl';
export const WEB_APP_API_WEB_ACL_ASSOCIATION_ID = 'WebAppApiWebAclAssociation';
export const WEB_APP_API_WEB_ACL_METRIC_NAME = 'MathPracsWebAppApiWebAcl';
export const WEB_APP_API_WEB_ACL_IP_RATE_LIMIT = 50;
export const WEB_APP_API_WEB_ACL_IP_RATE_LIMIT_EVALUATION_WINDOW_SECONDS = 300;
export const WEB_APP_API_WEB_ACL_MANAGED_RULE_GROUP_VENDOR_NAME = 'AWS';
export const WEB_APP_API_WEB_ACL_IP_REPUTATION_MANAGED_RULE_GROUP_NAME = 'AWSManagedRulesAmazonIpReputationList';
export const WEB_APP_API_WEB_ACL_COMMON_RULE_SET_MANAGED_RULE_GROUP_NAME = 'AWSManagedRulesCommonRuleSet';
export const WEB_APP_API_WEB_ACL_KNOWN_BAD_INPUTS_MANAGED_RULE_GROUP_NAME = 'AWSManagedRulesKnownBadInputsRuleSet';

export const ORIGIN_VERIFY_SECRET_NAME = 'mathpracs-web-app-origin-verify';
export const ORIGIN_VERIFY_SECRET_ID = 'OriginVerifySecret';
export const ORIGIN_VERIFY_SECRET_LENGTH = 48;
export const ORIGIN_VERIFY_HEADER_NAME = 'x-origin-verify';
export const WEB_APP_API_WEB_ACL_ORIGIN_VERIFY_RULE_NAME = 'mathpracs-web-app-api-allow-from-cloudfront';
export const WEB_APP_API_WEB_ACL_ORIGIN_VERIFY_RULE_METRIC_NAME = 'MathPracsWebAppApiAllowFromCloudFront';

export const FRONTEND_WEB_ACL_NAME = 'mathpracs-web-app-frontend-web-acl';
export const FRONTEND_WEB_ACL_ID = 'FrontendWebAcl';
export const FRONTEND_WEB_ACL_METRIC_NAME = 'MathPracsWebAppFrontendWebAcl';
export const FRONTEND_WEB_ACL_API_IP_RATE_LIMIT_RULE_NAME = 'mathpracs-web-app-frontend-api-ip-rate-limit';
export const FRONTEND_WEB_ACL_API_IP_RATE_LIMIT_RULE_METRIC_NAME = 'MathPracsWebAppFrontendApiIpRateLimit';
export const FRONTEND_WEB_ACL_IP_REPUTATION_RULE_NAME = 'mathpracs-web-app-frontend-ip-reputation';
export const FRONTEND_WEB_ACL_IP_REPUTATION_RULE_METRIC_NAME = 'MathPracsWebAppFrontendIpReputation';
export const FRONTEND_WEB_ACL_COMMON_RULE_SET_RULE_NAME = 'mathpracs-web-app-frontend-common-rule-set';
export const FRONTEND_WEB_ACL_COMMON_RULE_SET_RULE_METRIC_NAME = 'MathPracsWebAppFrontendCommonRuleSet';
export const FRONTEND_WEB_ACL_KNOWN_BAD_INPUTS_RULE_NAME = 'mathpracs-web-app-frontend-known-bad-inputs';
export const FRONTEND_WEB_ACL_KNOWN_BAD_INPUTS_RULE_METRIC_NAME = 'MathPracsWebAppFrontendKnownBadInputs';

export const CFN_OUTPUT_API_URL_ID = 'ApiUrl';
export const CFN_OUTPUT_API_URL_DESCRIPTION = 'API Gateway URL for the web app';

export const ALARM_NOTIFIER_LAMBDA_NAME = 'mathpracs-web-app-alarm-notifier';
export const ALARM_NOTIFIER_LAMBDA_ID = 'AlarmNotifierFunction';
export const ALARM_NOTIFIER_LAMBDA_RUNTIME = lambda.Runtime.PYTHON_3_10;
export const ALARM_NOTIFIER_LAMBDA_ENTRY = '../MathPracsWebApp/backend/alarm_notifier';
export const ALARM_NOTIFIER_LAMBDA_HANDLER = 'lambda_handler';
export const ALARM_NOTIFIER_LAMBDA_TIMEOUT = cdk.Duration.seconds(30);
export const ALARM_NOTIFIER_LAMBDA_MEMORY_SIZE = 128;
export const ALARM_NOTIFIER_LAMBDA_BUNDLING_ASSET_EXCLUDES = ['tests', 'pytest.ini', '.venv', '.pytest_cache', 'requirements.in', 'requirements-dev.in', 'requirements-dev.txt'];
export const ALARM_NOTIFIER_LAMBDA_ENV_VAR_KEY_DISCORD_SECRETS_ARN = 'DISCORD_SECRETS_ARN';

export const ALARM_NOTIFIER_DLQ_NAME = 'mathpracs-web-app-alarm-notifier-dlq';
export const ALARM_NOTIFIER_DLQ_ID = 'AlarmNotifierDLQ';
export const ALARM_NOTIFIER_DLQ_RETENTION_PERIOD = cdk.Duration.days(14);

export const ALARM_SNS_TOPIC_NAME = 'mathpracs-web-app-alarms';
export const ALARM_SNS_TOPIC_ID = 'WebAppAlarmTopic';

export const ALARM_NUMBER_LOCKED_ID = 'NumberLockedAlarm';
export const ALARM_NUMBER_LOCKED_NAME = 'mathpracs-web-app-number-locked';
export const ALARM_NUMBER_LOCKED_DESCRIPTION = 'Web App: a phone number was locked after too many incorrect login codes';
export const ALARM_NUMBER_LOCKED_PERIOD = cdk.Duration.minutes(1);
export const ALARM_NUMBER_LOCKED_THRESHOLD = 1;

export const ALARM_CODE_REJECTED_SPIKE_ID = 'CodeRejectedSpikeAlarm';
export const ALARM_CODE_REJECTED_SPIKE_NAME = 'mathpracs-web-app-code-rejected-spike';
export const ALARM_CODE_REJECTED_SPIKE_DESCRIPTION = 'Web App: more than 20 incorrect login codes in an hour';
export const ALARM_CODE_REJECTED_SPIKE_PERIOD = cdk.Duration.hours(1);
export const ALARM_CODE_REJECTED_SPIKE_THRESHOLD = 20;

export const METRIC_CATEGORY_LOGIN_SECURITY = 'LoginSecurity';
export const METRIC_REASON_NUMBER_LOCKED = 'NumberLocked';
export const METRIC_REASON_CODE_REJECTED = 'CodeRejected';
export const METRIC_REASON_TURNSTILE_REJECTED = 'TurnstileRejected';

export const ALARM_TURNSTILE_REJECTED_SPIKE_ID = 'TurnstileRejectedSpikeAlarm';
export const ALARM_TURNSTILE_REJECTED_SPIKE_NAME = 'mathpracs-web-app-turnstile-rejected-spike';
export const ALARM_TURNSTILE_REJECTED_SPIKE_DESCRIPTION = 'Web App: more than 20 failed Cloudflare Turnstile checks in an hour';
export const ALARM_TURNSTILE_REJECTED_SPIKE_PERIOD = cdk.Duration.hours(1);
export const ALARM_TURNSTILE_REJECTED_SPIKE_THRESHOLD = 20;

export const ALARM_CANCEL_SESSION_LAMBDA_ERRORS_ID = 'CancelSessionLambdaErrorsAlarm';
export const ALARM_CANCEL_SESSION_LAMBDA_ERRORS_NAME = 'mathpracs-web-app-cancel-session-lambda-errors';
export const ALARM_CANCEL_SESSION_LAMBDA_ERRORS_DESCRIPTION = 'Web App: the cancel session Lambda crashed or timed out, so a cancel may have stopped halfway';
export const ALARM_CANCEL_SESSION_LAMBDA_ERRORS_PERIOD = cdk.Duration.minutes(1);
export const ALARM_CANCEL_SESSION_LAMBDA_ERRORS_THRESHOLD = 1;

export const ALARM_FAILURE_NAME_PREFIX = 'mathpracs-web-app';
export const ALARM_FAILURE_PERIOD = cdk.Duration.minutes(1);
export const ALARM_FAILURE_THRESHOLD = 1;
export const ALARM_FAILURE_CONFIG: { metricName: string; reasons: string[]; namePrefix: string }[] = [
  { metricName: 'APIFailure', reasons: ['TurnstileSiteverifyFailed', 'TwilioVerificationCheckFailed', 'TwilioVerificationSendFailed', 'TwilioVerifyRateLimitSetupFailed', 'TwilioVerifyServiceCreateFailed', 'TwilioVerifyServiceDeleteFailed', 'TwilioVerifyServiceUpdateFailed'], namePrefix: 'api-failure' },
  { metricName: 'CognitoFailure', reasons: ['AuthChallengeTriggerFailed', 'CreateUserFailed'], namePrefix: 'cognito-failure' },
  { metricName: 'LoginAttemptsDDB', reasons: ['GetLoginAttemptsException', 'RecordCodeSentException', 'ReserveLoginAttemptException', 'ResetLoginAttemptsException'], namePrefix: 'login-attempts-ddb' },
  { metricName: 'StudentInfoDDB', reasons: ['MetadataScanException', 'GetStudentException', 'GetLateCancellationsException'], namePrefix: 'student-info-ddb' },
  { metricName: 'SessionsDDB', reasons: ['QueryException'], namePrefix: 'sessions-ddb' },
  { metricName: 'TutorInfoDDB', reasons: ['GetTutorException', 'GetTutorMetadataException', 'NoCalendarId', 'NoDiscordChannel', 'NoDiscordUserId', 'UnknownTimezone'], namePrefix: 'tutor-info-ddb' },
  { metricName: 'SessionCancellationsDDB', reasons: ['GetCancellationException', 'LockException', 'QueryException', 'UnlockException'], namePrefix: 'session-cancellations-ddb' },
  { metricName: 'GoogleCalendar', reasons: ['CancelEventException'], namePrefix: 'google-calendar' },
  { metricName: 'TutorDiscord', reasons: ['PostException'], namePrefix: 'tutor-discord' },
  { metricName: 'ParentText', reasons: ['SendException'], namePrefix: 'parent-text' },
  { metricName: 'TransactionsDDB', reasons: ['QueryTransactionsException'], namePrefix: 'transactions-ddb' },
  { metricName: 'PaymentDocSSM', reasons: ['GetParameterException'], namePrefix: 'payment-doc-ssm' },
  { metricName: 'UnknownFailures', reasons: ['UnhandledException'], namePrefix: 'unknown-failures' },
];

export const WARMUP_EVENT_KEY = 'warmup';

export const METRICS_NAMESPACE = 'MathPracs/WebApp';

export const LAMBDA_LOG_RETENTION = logs.RetentionDays.SIX_MONTHS;
