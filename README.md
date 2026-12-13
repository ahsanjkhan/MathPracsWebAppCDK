### What Is This

This is the Infrastructure-as-Code of the MathPracs web app, a portal where parents and students log in to see upcoming sessions, session history, and balances for students enrolled in tutoring with MathPracs.

You can learn more about MathPracs at https://mathpracs.com

### How Does It Work

This uses the power of AWS Cloud Development Kit (CDK) to create the following infrastructure:

1. AWS CodePipeline to manage automatic deployments (Beta then Prod) whenever a commit is pushed to GitHub.
2. Frontend (React + Mantine) and AWS Lambda Functions - https://github.com/ahsanjkhan/MathPracsWebApp
3. AWS S3 Bucket holding the frontend build and a `config.json` with that stage's API URL
4. AWS CloudFront Distribution serving the frontend, with a security headers policy including a Content-Security-Policy that only allows calls to this stage's API
5. AWS Cognito User Pool (Lite feature plan) and App Client for passwordless login, with custom authentication challenge Lambda triggers (define, create, verify). The App Client secret is managed by Cognito in AWS Secrets Manager and rotated every 7 days. OAuth is disabled on the App Client and users cannot edit their own profile attributes
6. Twilio Verify Service, one per stage, created and managed through a CDK custom resource, with a rate limit of 10 login codes per phone number per day
7. AWS API Gateway REST API with the login endpoints (`POST /login/code`, `/login/verify`, `/login/refresh`, `/logout`), callable only from the CloudFront frontend, with stage throttling and reserved concurrency on its Lambdas
8. AWS WAF web ACL on the API with a per-IP rate limit
9. AWS DynamoDB Table (`mathpracs-web-app-login-attempts`) that locks a phone number after 5 incorrect login codes in a row
10. AWS CloudWatch Alarms (a phone number got locked; more than 20 incorrect login codes in an hour) that notify an AWS SNS Topic, whose alarm notifier Lambda posts to Discord
11. Cross-stack imports from MathPracsPaymentRemindersCDK (Twilio API Secrets) and MathPracs-TutoringManagement-CDK (StudentsMetadataV2 DynamoDB Table, Discord Secrets)

### What Are The Components

AWS CodePipeline, AWS S3, AWS CloudFront, AWS API Gateway, AWS WAF, AWS CloudWatch, AWS SNS, AWS SQS, AWS Cognito, AWS Lambda, AWS DynamoDB, AWS SecretsManager, Twilio Verify API.

### Multi-Account Pipeline

The pipeline deploys to **Beta** (655383751455) first, then **Prod** (786802935034). Both accounts are in `us-east-1`.

### How To Deploy

Raising a Pull Request for commits on a feature branch, getting it approved, and squashing and merging into `main` on either this repo or [MathPracsWebApp](https://github.com/ahsanjkhan/MathPracsWebApp) automatically triggers the CodePipeline, which builds the frontend, runs CDK synth, and deploys to Beta then Prod.

#### First-Time Setup (New AWS Account)

1. **Install Node.js** (version 20), **AWS CLI**, and **Finch** (`brew install finch && finch vm init && finch vm start`)

2. **Raise the Lambda concurrent executions quota to 1000** (with new account creds exported). New accounts can start at 10, which is too low for the reserved concurrency this stack sets. Wait until the request shows `APPROVED`:
   ```bash
   aws service-quotas request-service-quota-increase --service-code lambda --quota-code L-B99A9384 --desired-value 1000
   aws service-quotas list-requested-service-quota-change-history --service-code lambda --query "RequestedQuotas[].[QuotaCode,DesiredValue,Status]" --output text
   ```

3. **Bootstrap CDK in the new account** (with new account creds exported):
   ```bash
   npx cdk bootstrap aws://<NEW_ACCOUNT_ID>/us-east-1 \
     --trust <PIPELINE_ACCOUNT_ID> \
     --cloudformation-execution-policies arn:aws:iam::aws:policy/AdministratorAccess
   ```

4. **Deploy the pipeline stack** (with pipeline/prod account creds exported). This repo and [MathPracsWebApp](https://github.com/ahsanjkhan/MathPracsWebApp) must be cloned side by side:
   ```bash
   (cd ../MathPracsWebApp/frontend && npm install && npm run build)
   npm install
   CDK_DOCKER=finch npx cdk deploy MathPracsWebAppPipelineStack
   ```

After this, all future changes are deployed automatically via the pipeline.

#### Stack Dependencies

This stack imports shared resources from other stacks. **Deploy in this order:**

1. **[MathPracs-TutoringManagement-CDK](https://github.com/ahsanjkhan/MathPracs-TutoringManagement-CDK)** — StudentsMetadataV2 DynamoDB Table (`MathPracs-StudentsMetadataV2Table-Arn`), Discord Secrets (`MathPracs-DiscordCredentials-Arn`)
2. **[MathPracsPaymentRemindersCDK](https://github.com/ahsanjkhan/MathPracsPaymentRemindersCDK)** — Twilio API Secrets (`MathPracs-ApiSecrets-Arn`)

Both must be deployed in the target account before this stack.

#### Post-Deploy: Discord Alarms Channel

Create a `#web-app-alarms` Discord channel and add its ID to the shared Discord secret (`tutoring-api/discord-credentials-cdk`, from MathPracs-TutoringManagement-CDK) under the key `web_app_alarms_channel_id`, in each account. The alarm notifier Lambda posts there.

#### Post-Deploy: Twilio Secret Already Shared

This stack uses the Twilio secret created by MathPracsPaymentRemindersCDK. The Twilio Verify Service is created automatically during deployment (one per stage, in the shared Twilio account) and deleted if removed from the stack.

#### Manual Deployments (Avoid if possible)
1. Make changes on feature branch.
2. Commit those changes and raise Pull Request as usual.
3. Deploy the changes directly:
   ```bash
   CDK_DOCKER=finch npx cdk deploy MathPracsWebAppStack
   ```

#### Unlocking A Locked Phone Number

After 5 incorrect login codes in a row, a phone number is locked and its user sees "Unable to log in. Please contact MathPracs." To unlock it (with that stage's account creds exported), delete its item, using the number in StudentsMetadataV2 format:

```bash
aws dynamodb delete-item --table-name mathpracs-web-app-login-attempts \
  --key '{"phoneNumber": {"S": "<PHONE_NUMBER>"}}'
```

#### Signing Out A Removed Phone Number

Removing a phone number from StudentsMetadataV2 stops new logins, but a parent who is already logged in can stay logged in for up to 14 days. To end their sessions right away (with that stage's account creds exported), sign them out everywhere, using the number in StudentsMetadataV2 format. Their open page stops working within an hour.

```bash
USER_POOL_ID=$(aws cognito-idp list-user-pools --max-results 60 \
  --query "UserPools[?Name=='mathpracs-web-app-users'].Id" --output text)
aws cognito-idp admin-user-global-sign-out --user-pool-id "$USER_POOL_ID" \
  --username <PHONE_NUMBER>
```

### Useful Commands

- `CDK_DOCKER=finch npx cdk diff` - Compare deployed stack with current state
- `CDK_DOCKER=finch npx cdk synth` - Emit the synthesized CloudFormation template
- `CDK_DOCKER=finch npx cdk deploy` - Deploy with Finch Docker support
- `CDK_DOCKER=finch npx cdk destroy` - Destroy the stack # DANGEROUS!!
- `finch vm status` - See Finch VM Status
- `finch vm stop` - Stop Finch VM
