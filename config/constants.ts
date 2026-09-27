import * as cdk from "aws-cdk-lib";

export const FRONTEND_BUCKET_NAME = 'mathpracs-web-app-frontend';
export const FRONTEND_BUCKET_ID = 'FrontendBucket';

export const FRONTEND_DISTRIBUTION_ID = 'FrontendDistribution';

export const FRONTEND_DEPLOYMENT_ID = 'FrontendDeployment';
export const FRONTEND_DEPLOYMENT_SOURCE = '../MathPracsWebApp/frontend/dist';

export const CFN_OUTPUT_FRONTEND_URL_ID = 'FrontendUrl';
export const CFN_OUTPUT_FRONTEND_URL_DESCRIPTION = 'CloudFront URL for the web app';

export const USER_POOL_NAME = 'mathpracs-web-app-users';
export const USER_POOL_ID = 'UserPool';

export const USER_POOL_CLIENT_NAME = 'mathpracs-web-app-client';
export const USER_POOL_CLIENT_ID = 'UserPoolClient';
export const USER_POOL_CLIENT_ID_TOKEN_VALIDITY = cdk.Duration.hours(1);
export const USER_POOL_CLIENT_ACCESS_TOKEN_VALIDITY = cdk.Duration.hours(1);
export const USER_POOL_CLIENT_REFRESH_TOKEN_VALIDITY = cdk.Duration.days(14);
