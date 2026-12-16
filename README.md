### What Is This

This is the Infrastructure-as-Code of the MathPracs web app, a portal where parents and students log in to see upcoming sessions, session history, and balances for students enrolled in tutoring with MathPracs.

You can learn more about MathPracs at https://mathpracs.com

### How Does It Work

This uses the power of AWS Cloud Development Kit (CDK) to create the following infrastructure:

1. AWS CodePipeline to manage automatic deployments (Beta then Prod) whenever a commit is pushed to GitHub.
2. Frontend (React + Mantine) and AWS Lambda Functions - https://github.com/ahsanjkhan/MathPracsWebApp
3. AWS S3 Bucket holding the frontend build and a `config.json` with that stage's API URL and Cloudflare Turnstile site key
4. AWS CloudFront Distribution serving the frontend on `beta.app.mathpracs.com` (Beta) or `app.mathpracs.com` (Prod), with an AWS Certificate Manager certificate validated through DNS, a CloudFront Function that permanently redirects any other address (such as the distribution's own `cloudfront.net` address) to that domain and serves `index.html` for app pages (any path whose last part has no file extension, such as `/students/<name>/history`), so React Router's URLs work on refresh without rewriting error responses (which would turn the API's 403 and 404 answers into the page), an `/api/*` route to the API (no caching) whose CloudFront Function strips the `/api` prefix and copies the `__Host-id_token` cookie into the `Authorization` header for the Cognito authorizer, and a security headers policy including a Content-Security-Policy that only allows calls to this stage's API, plus Cloudflare Turnstile's script and frame
5. AWS Cognito User Pool (Lite feature plan) and App Client for passwordless login, with one Lambda handling all three custom authentication challenge triggers (define, create, verify). The App Client secret is managed by Cognito in AWS Secrets Manager and rotated every 7 days. OAuth is disabled on the App Client and users can only edit their own `locale` attribute, which the app does not use (Cognito treats an empty list as "all attributes writable", so one unused attribute is the minimum)
6. Twilio Verify Service, one per stage, created and managed through a CDK custom resource, with a rate limit of 10 login codes per phone number per day
7. AWS API Gateway REST API with the login endpoints (`POST /login/code`, `/login/verify`, `/login/refresh`, `/logout`) and the parent portal's read-only data endpoints (`GET /students`, `GET /students/{studentName}/sessions/upcoming`, `/sessions/history` and `/payments`, served by one routed students API Lambda and protected by a Cognito user pool authorizer that requires the ID token), with CORS allowing only the frontend's domain in browsers (including on API Gateway's own 4XX/5XX responses), stage throttling, and reserved concurrency on its Lambdas. The three Lambdas on the login path (send login code, verify login code, and the Cognito challenge trigger Lambda) and the students API Lambda are each invoked every minute by an AWS EventBridge rule with a `{"warmup": true}` event to keep them warm (a much cheaper alternative to provisioned concurrency, without its guarantee)
8. AWS WAF web ACL on the CloudFront distribution, where it sees each visitor's real IP: a per-IP rate limit on `/api/*` requests and the AWS managed IP reputation, core and known bad inputs rule groups. The API keeps its own regional web ACL with the same rules for now
9. AWS DynamoDB Table (`mathpracs-web-app-login-attempts`) that locks a phone number after 5 incorrect login codes in a row
10. AWS CloudWatch Logs for every Lambda, kept for 6 months. AWS CloudWatch Alarms that notify an AWS SNS Topic, whose alarm notifier Lambda posts to Discord: one alarm per failure reason (any occurrence in a minute) for every metric the Lambdas emit, plus a phone number got locked, more than 20 incorrect login codes in an hour, and more than 20 failed Cloudflare Turnstile checks in an hour. A unit test fails if any metric in the MathPracsWebApp Lambdas has no alarm
11. A manually created AWS SecretsManager secret (`mathpracs-web-app-twilio-credentials`) holding a Twilio Restricted API key that can only use Twilio Verify, one key per stage
12. Cloudflare Turnstile bot check on the login page, one widget per stage. The send login code Lambda checks the token with Cloudflare before texting a code, using the secret key from a manually created AWS SecretsManager secret (`mathpracs-web-app-turnstile-credentials`); the public site keys are in `config/constants.ts`
13. Cross-stack imports from MathPracs-TutoringManagement-CDK (StudentsMetadataV2, StudentsV2, TutorsV2, Transactions and Sessions DynamoDB Tables, plus the Sessions table's `summary-utcStart-index`, and Discord Secrets)

### What Are The Components

AWS CodePipeline, AWS Certificate Manager, AWS S3, AWS CloudFront, AWS API Gateway, AWS WAF, AWS CloudWatch, AWS SNS, AWS SQS, AWS EventBridge, AWS Cognito, AWS Lambda, AWS DynamoDB, AWS SecretsManager, Twilio Verify API, Cloudflare Turnstile.

### Multi-Account Pipeline

The pipeline deploys to **Beta** (655383751455) first, then **Prod** (786802935034). Both accounts are in `us-east-1`.

### How To Deploy

Raising a Pull Request for commits on a feature branch, getting it approved, and squashing and merging into `main` on either this repo or [MathPracsWebApp](https://github.com/ahsanjkhan/MathPracsWebApp) automatically triggers the CodePipeline, which runs the unit tests of both repos, builds the frontend, runs CDK synth, and deploys to Beta then Prod. If any unit test fails, the Synth step fails and nothing is deployed to Beta or Prod.

#### Running The Unit Tests (Required Before Every Pull Request)

Run the unit tests of this repo locally and make sure they pass before raising a Pull Request. They check that key resources exist with the right settings (for example the students API Lambda, its permissions, and the Cognito authorizer on the student data routes). They skip building the Lambda packages, so they run in seconds without Finch, but [MathPracsWebApp](https://github.com/ahsanjkhan/MathPracsWebApp) must be cloned next to this repo:
```bash
npm install
npm test
```
MathPracsWebApp has its own unit tests; see its README.

#### First-Time Setup (New AWS Account)

1. **Install Node.js** (version 20), **AWS CLI**, and **Finch** (`brew install finch && finch vm init && finch vm start`)

2. **Raise the Lambda concurrent executions quota to 1000** (with new account creds exported). New accounts can start at 10, which is too low for the reserved concurrency this stack sets. Wait until the request shows `APPROVED`:
   ```bash
   aws service-quotas request-service-quota-increase --service-code lambda --quota-code L-B99A9384 --desired-value 1000
   aws service-quotas list-requested-service-quota-change-history --service-code lambda --query "RequestedQuotas[].[QuotaCode,DesiredValue,Status]" --output text
   ```

3. **Create a Twilio Restricted API key for this stage** (beta and prod share one Twilio account, but each stage gets its own key so either can be revoked alone):
   1. In the Twilio Console, go to **Account → API keys & tokens → Create API key**.
   2. Name it `mathpracs-web-app-beta` or `mathpracs-web-app-prod`, and set **Key type** to **Restricted**.
   3. Under **Permissions**, grant only these **Verify** permissions:
      - Services: create, update, delete
      - Rate Limits: list, create, update
      - Rate Limit Buckets: list, create, update
      - Verifications: create
      - Verification Checks: create
   4. Click **Create**, then copy the key's **SID** (starts with `SK`) and **Secret**. Twilio shows the secret only once.
   5. Copy your **Account SID** (starts with `AC`) from the Twilio Console home page.

4. **Store the key in AWS Secrets Manager** (with new account creds exported). This must exist before the first deploy, because the Twilio Verify Service is created during deployment:
   ```bash
   aws secretsmanager create-secret --name mathpracs-web-app-twilio-credentials \
     --description "Twilio Restricted API key (Verify only) for the MathPracs web app" \
     --secret-string '{"twilioAccountSid":"<AC...>","twilioApiKeySid":"<SK...>","twilioApiKeySecret":"<KEY_SECRET>"}'
   ```

5. **Create a Cloudflare Turnstile widget for this stage and store its secret key** (with new account creds exported). Beta and prod share one Cloudflare account (signed up with mathpracstutoring@gmail.com), but each stage gets its own widget so either can be rotated alone. The secret must exist before the first deploy, because login codes are not sent without it:
   1. In the Cloudflare dashboard, go to **Turnstile → Add widget**.
   2. Name it `mathpracs-web-app-beta` or `mathpracs-web-app-prod`, and add that stage's hostnames: its CloudFront address and its custom domain (`beta.app.mathpracs.com` or `app.mathpracs.com`).
   3. Set **Widget mode** to **Managed** and leave **Pre-clearance** off, then click **Create**.
   4. Store the **Secret Key** (it asks for the key without showing it):
      ```bash
      read -s "TS_SECRET?Turnstile secret key: " && aws secretsmanager create-secret --name mathpracs-web-app-turnstile-credentials \
        --description "Cloudflare Turnstile secret key for the web app login page" \
        --secret-string "{\"turnstileSecretKey\":\"$TS_SECRET\"}" --query Name --output text; unset TS_SECRET
      ```
   5. Add the **Site Key** (public) for this account ID to `TURNSTILE_SITE_KEYS_BY_ACCOUNT` in `config/constants.ts`.

6. **Bootstrap CDK in the new account** (with new account creds exported):
   ```bash
   npx cdk bootstrap aws://<NEW_ACCOUNT_ID>/us-east-1 \
     --trust <PIPELINE_ACCOUNT_ID> \
     --cloudformation-execution-policies arn:aws:iam::aws:policy/AdministratorAccess
   ```

7. **Connect GitHub to the pipeline account** (with pipeline/prod account creds exported). Done once per pipeline account and shared by every MathPracs pipeline, so skip it if `/mathpracs/github-connection-arn` already exists:
   - AWS Console → **Developer Tools → Settings → Connections → Create connection** → GitHub, name it `MathPracs-GitHub-Connection`, and install the AWS Connector for GitHub app with access to the MathPracs repos. Wait until its status is **Available**.
   - Store its ARN where the pipeline stacks read it:
     ```bash
     aws ssm put-parameter --name /mathpracs/github-connection-arn --type String --value <CONNECTION_ARN>
     ```

8. **Deploy the pipeline stack** (with pipeline/prod account creds exported). This repo and [MathPracsWebApp](https://github.com/ahsanjkhan/MathPracsWebApp) must be cloned side by side:
   ```bash
   (cd ../MathPracsWebApp/frontend && npm install && npm run build)
   npm install
   CDK_DOCKER=finch npx cdk deploy MathPracsWebAppPipelineStack
   ```

After this, all future changes are deployed automatically via the pipeline.

#### Stack Dependencies

This stack imports shared resources from [MathPracs-TutoringManagement-CDK](https://github.com/ahsanjkhan/MathPracs-TutoringManagement-CDK):
- StudentsMetadataV2 DynamoDB Table (`MathPracs-StudentsMetadataV2Table-Arn`)
- StudentsV2 DynamoDB Table (`MathPracs-StudentsV2Table-Arn`)
- TutorsV2 DynamoDB Table (`MathPracs-TutorsV2Table-Arn`), which the students API Lambda may only read the `tutorId` and `tutorName` fields of
- Transactions DynamoDB Table (`MathPracs-TransactionsTable-Arn`), queried by student; the students API may only read `transactionType`, `amount` and `timestamp` (never `actionBy`)
- Sessions DynamoDB Table (`MathPracs-SessionsTable-Arn`) and its `summary-utcStart-index` (referenced by name, so it must exist in that stack)
- Discord Secrets (`MathPracs-DiscordCredentials-Arn`)

**That stack must be deployed first** in the target account.

#### Hostinger DNS Records For The Web App Domain

`mathpracs.com`'s DNS is managed in Hostinger, which can't delegate a subdomain to Route 53, so each stage's domain needs two `CNAME` records added by hand in Hostinger's DNS editor. Do this once per stage, the first time it deploys with its certificate:
1. **Certificate validation.** The deploy waits while the certificate is pending validation. Get the validation record (with that account's creds exported):
   ```bash
   aws acm list-certificates --region us-east-1 --query "CertificateSummaryList[?DomainName=='app.mathpracs.com'].CertificateArn" --output text
   aws acm describe-certificate --region us-east-1 --certificate-arn <arn> --query "Certificate.DomainValidationOptions[0].ResourceRecord"
   ```
   (use `beta.app.mathpracs.com` for Beta). In Hostinger, add a `CNAME` whose name is the record's `Name` without `.mathpracs.com.` at the end, and whose value is its `Value`. The certificate is issued within minutes and the deploy continues. Keep this record: ACM uses it to renew the certificate automatically.
2. **Domain.** Once the stage has deployed, add a `CNAME` named `app` (Prod) or `beta.app` (Beta) whose value is the stack's `FrontendDistributionDomainName` output (the distribution's `cloudfront.net` address). Until this record exists, the site redirects to a domain that doesn't resolve yet.

If the distribution is ever replaced, its `cloudfront.net` address changes and the domain `CNAME` must be updated.

#### Post-Deploy: Discord Alarms Channel

The alarm notifier Lambda posts to a `#web-app` Discord channel whose ID it reads from the shared Discord secret (`tutoring-api/discord-credentials-cdk`, from MathPracs-TutoringManagement-CDK). Beta posts to the `MathPracs-DEV HQ` server and Prod to `MathPracs HQ`. Do this once per account (with that account's creds exported):
1. In that account's Discord server, create a text channel named `#web-app` under the **Dev Discussions** category, next to the other projects' alarm channels.
2. Copy its channel ID: in Discord, turn on **User Settings → Advanced → Developer Mode**, then right-click the channel and click **Copy Channel ID**.
3. Add it to the secret under the key `web_app_alarms_channel_id`. `put-secret-value` replaces the whole secret, so this reads the secret, adds only the new key, and writes it back without printing it:
   ```bash
   aws secretsmanager get-secret-value --secret-id tutoring-api/discord-credentials-cdk --query SecretString --output text \
     | python3 -c "import json,sys; s=json.load(sys.stdin); s['web_app_alarms_channel_id']='<CHANNEL_ID>'; print(json.dumps(s))" > /tmp/dc.json \
     && aws secretsmanager put-secret-value --secret-id tutoring-api/discord-credentials-cdk --secret-string file:///tmp/dc.json --query VersionId --output text; \
     rm -f /tmp/dc.json
   ```
4. Test it by forcing an alarm. It posts to `#web-app` and returns to OK on its own within a minute:
   ```bash
   aws cloudwatch set-alarm-state --alarm-name mathpracs-web-app-number-locked \
     --state-value ALARM --state-reason "Manual test of Discord alarm notifications"
   ```

#### Twilio Verify Service

The Twilio Verify Service is created automatically during deployment (one per stage, in the shared Twilio account) using the stage's Restricted API key, and deleted if removed from the stack.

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

#### Login Code Limit

Each phone number can get 10 login codes per day. After that, its user sees "Limit exceeded. Please try again later." for up to 24 hours. Twilio has no way to reset this count, including deleting and recreating the rate limit or its bucket, so the user has to wait.

#### Signing Out A Removed Phone Number

Removing a phone number from StudentsMetadataV2 stops new logins, but a parent who is already logged in can stay logged in for up to 14 days. To end their sessions right away (with that stage's account creds exported), sign them out everywhere, using the number in StudentsMetadataV2 format. Their open page stops working within 5 minutes (the ID token lifetime).

```bash
USER_POOL_ID=$(aws cognito-idp list-user-pools --max-results 60 \
  --query "UserPools[?Name=='mathpracs-web-app-users'].Id" --output text)
aws cognito-idp admin-user-global-sign-out --user-pool-id "$USER_POOL_ID" \
  --username <PHONE_NUMBER>
```

#### Rotating The Twilio API Key

Do this if a key may have leaked, or to rotate it routinely (with that stage's account creds exported). The Lambdas read the secret on every call, so the new key is used immediately:
1. Create a new Restricted API key in Twilio with the same permissions (First-Time Setup step 3).
2. Put it in the secret:
   ```bash
   aws secretsmanager put-secret-value --secret-id mathpracs-web-app-twilio-credentials \
     --secret-string '{"twilioAccountSid":"<AC...>","twilioApiKeySid":"<NEW_SK...>","twilioApiKeySecret":"<NEW_KEY_SECRET>"}'
   ```
3. Send a login code on that stage's web app to confirm it works.
4. Delete the old key in the Twilio Console (**Account → API keys & tokens**).

#### Rotating The Turnstile Secret Key

Do this if the key may have leaked (with that stage's account creds exported). The send login code Lambda reads the secret on every call, so the new key is used immediately:
1. In the Cloudflare dashboard, go to **Turnstile**, open that stage's widget, and click **Rotate Secret Key**.
2. Put the new key in the secret:
   ```bash
   read -s "TS_SECRET?New Turnstile secret key: " && aws secretsmanager put-secret-value --secret-id mathpracs-web-app-turnstile-credentials \
     --secret-string "{\"turnstileSecretKey\":\"$TS_SECRET\"}" --query VersionId --output text; unset TS_SECRET
   ```
3. Send a login code on that stage's web app to confirm it works.

### Useful Commands

- `npm test` - Run the unit tests
- `CDK_DOCKER=finch npx cdk diff` - Compare deployed stack with current state
- `CDK_DOCKER=finch npx cdk synth` - Emit the synthesized CloudFormation template
- `CDK_DOCKER=finch npx cdk deploy` - Deploy with Finch Docker support
- `CDK_DOCKER=finch npx cdk destroy` - Destroy the stack # DANGEROUS!!
- `finch vm status` - See Finch VM Status
- `finch vm stop` - Stop Finch VM
