import * as lambda from "aws-cdk-lib/aws-lambda";
import * as cdk from "aws-cdk-lib";
import * as cognito from "aws-cdk-lib/aws-cognito";

export const FRONTEND_BUCKET_NAME = 'mathpracs-web-app-frontend';
export const FRONTEND_BUCKET_ID = 'FrontendBucket';

export const FRONTEND_DISTRIBUTION_ID = 'FrontendDistribution';

export const FRONTEND_DEPLOYMENT_ID = 'FrontendDeployment';
export const FRONTEND_DEPLOYMENT_SOURCE = '../MathPracsWebApp/frontend/dist';

export const CFN_OUTPUT_FRONTEND_URL_ID = 'FrontendUrl';
export const CFN_OUTPUT_FRONTEND_URL_DESCRIPTION = 'CloudFront URL for the web app';

export const USER_POOL_NAME = 'mathpracs-web-app-users';
export const USER_POOL_ID = 'UserPool';
export const USER_POOL_FEATURE_PLAN = cognito.FeaturePlan.LITE;

export const USER_POOL_CLIENT_NAME = 'mathpracs-web-app-client';
export const USER_POOL_CLIENT_ID = 'UserPoolClient';
export const USER_POOL_CLIENT_ID_TOKEN_VALIDITY = cdk.Duration.hours(1);
export const USER_POOL_CLIENT_ACCESS_TOKEN_VALIDITY = cdk.Duration.hours(1);
export const USER_POOL_CLIENT_REFRESH_TOKEN_VALIDITY = cdk.Duration.days(14);

export const VERIFY_SERVICE_SETUP_LAMBDA_NAME = 'mathpracs-web-app-verify-service-setup';
export const VERIFY_SERVICE_SETUP_LAMBDA_ID = 'VerifyServiceSetupFunction';
export const VERIFY_SERVICE_SETUP_LAMBDA_RUNTIME = lambda.Runtime.PYTHON_3_10;
export const VERIFY_SERVICE_SETUP_LAMBDA_ENTRY = '../MathPracsWebApp/backend/verify_service_setup';
export const VERIFY_SERVICE_SETUP_LAMBDA_HANDLER = 'lambda_handler';
export const VERIFY_SERVICE_SETUP_LAMBDA_TIMEOUT = cdk.Duration.minutes(1);
export const VERIFY_SERVICE_SETUP_LAMBDA_MEMORY_SIZE = 256;
export const VERIFY_SERVICE_SETUP_LAMBDA_ENV_VAR_KEY_API_SECRETS_ARN = 'SECRETS_ARN';

export const VERIFY_SERVICE_PROVIDER_ID = 'VerifyServiceProvider';

export const VERIFY_SERVICE_ID = 'VerifyService';
export const VERIFY_SERVICE_PROPERTY_FRIENDLY_NAME = 'FriendlyName';
export const VERIFY_SERVICE_PROPERTY_CODE_LENGTH = 'CodeLength';
export const VERIFY_SERVICE_PROPERTY_DO_NOT_SHARE_WARNING_ENABLED = 'DoNotShareWarningEnabled';
export const VERIFY_SERVICE_FRIENDLY_NAME = 'MathPracs';
export const VERIFY_SERVICE_CODE_LENGTH = 6;
export const VERIFY_SERVICE_DO_NOT_SHARE_WARNING_ENABLED = true;

export const DEFINE_AUTH_CHALLENGE_LAMBDA_NAME = 'mathpracs-web-app-define-auth-challenge';
export const DEFINE_AUTH_CHALLENGE_LAMBDA_ID = 'DefineAuthChallengeFunction';
export const DEFINE_AUTH_CHALLENGE_LAMBDA_RUNTIME = lambda.Runtime.PYTHON_3_10;
export const DEFINE_AUTH_CHALLENGE_LAMBDA_ENTRY = '../MathPracsWebApp/backend/define_auth_challenge';
export const DEFINE_AUTH_CHALLENGE_LAMBDA_HANDLER = 'lambda_handler';
export const DEFINE_AUTH_CHALLENGE_LAMBDA_TIMEOUT = cdk.Duration.seconds(5);
export const DEFINE_AUTH_CHALLENGE_LAMBDA_MEMORY_SIZE = 256;

export const CREATE_AUTH_CHALLENGE_LAMBDA_NAME = 'mathpracs-web-app-create-auth-challenge';
export const CREATE_AUTH_CHALLENGE_LAMBDA_ID = 'CreateAuthChallengeFunction';
export const CREATE_AUTH_CHALLENGE_LAMBDA_RUNTIME = lambda.Runtime.PYTHON_3_10;
export const CREATE_AUTH_CHALLENGE_LAMBDA_ENTRY = '../MathPracsWebApp/backend/create_auth_challenge';
export const CREATE_AUTH_CHALLENGE_LAMBDA_HANDLER = 'lambda_handler';
export const CREATE_AUTH_CHALLENGE_LAMBDA_TIMEOUT = cdk.Duration.seconds(5);
export const CREATE_AUTH_CHALLENGE_LAMBDA_MEMORY_SIZE = 256;

export const VERIFY_AUTH_CHALLENGE_LAMBDA_NAME = 'mathpracs-web-app-verify-auth-challenge';
export const VERIFY_AUTH_CHALLENGE_LAMBDA_ID = 'VerifyAuthChallengeFunction';
export const VERIFY_AUTH_CHALLENGE_LAMBDA_RUNTIME = lambda.Runtime.PYTHON_3_10;
export const VERIFY_AUTH_CHALLENGE_LAMBDA_ENTRY = '../MathPracsWebApp/backend/verify_auth_challenge';
export const VERIFY_AUTH_CHALLENGE_LAMBDA_HANDLER = 'lambda_handler';
export const VERIFY_AUTH_CHALLENGE_LAMBDA_TIMEOUT = cdk.Duration.seconds(5);
export const VERIFY_AUTH_CHALLENGE_LAMBDA_MEMORY_SIZE = 256;
export const VERIFY_AUTH_CHALLENGE_LAMBDA_ENV_VAR_KEY_API_SECRETS_ARN = 'SECRETS_ARN';
export const VERIFY_AUTH_CHALLENGE_LAMBDA_ENV_VAR_KEY_VERIFY_SERVICE_SID = 'VERIFY_SERVICE_SID';

export const METRICS_NAMESPACE = 'MathPracs/WebApp';
