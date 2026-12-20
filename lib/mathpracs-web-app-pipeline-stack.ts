import * as cdk from 'aws-cdk-lib';
import * as codepipeline from 'aws-cdk-lib/aws-codepipeline';
import * as ssm from 'aws-cdk-lib/aws-ssm';
import { Construct } from 'constructs';
import { CodePipeline, CodePipelineSource, ShellStep } from 'aws-cdk-lib/pipelines';
import { MathPracsWebAppStage } from './mathpracs-web-app-stage';

const CDK_REPO = 'ahsanjkhan/MathPracsWebAppCDK';
const WEB_APP_REPO = 'ahsanjkhan/MathPracsWebApp';
const MAIN_BRANCH = 'main';

export class MathPracsWebAppPipelineStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props);

    const connectionArn = ssm.StringParameter.valueForStringParameter(this, '/mathpracs/github-connection-arn');

    const cdkSource = CodePipelineSource.connection(CDK_REPO, MAIN_BRANCH, {
      connectionArn,
      triggerOnPush: true,
    });

    const webAppSource = CodePipelineSource.connection(WEB_APP_REPO, MAIN_BRANCH, {
      connectionArn,
      triggerOnPush: true,
    });

    const pipeline = new CodePipeline(this, 'Pipeline', {
      pipelineName: 'MathPracsWebAppPipeline',
      pipelineType: codepipeline.PipelineType.V2,
      crossAccountKeys: true,
      synth: new ShellStep('Synth', {
        input: cdkSource,
        additionalInputs: {
          '../MathPracsWebApp': webAppSource,
        },
        commands: [
          '(cd ../MathPracsWebApp/backend/students_api && pip install --require-hashes -r requirements-dev.txt && python -m pytest)',
          '(cd ../MathPracsWebApp/backend/cancel_session && pip install --require-hashes -r requirements-dev.txt && python -m pytest)',
          '(cd ../MathPracsWebApp/backend/send_login_code && pip install --require-hashes -r requirements-dev.txt && python -m pytest)',
          '(cd ../MathPracsWebApp/backend/verify_login_code && pip install --require-hashes -r requirements-dev.txt && python -m pytest)',
          '(cd ../MathPracsWebApp/backend/refresh_login && pip install --require-hashes -r requirements-dev.txt && python -m pytest)',
          '(cd ../MathPracsWebApp/backend/logout && pip install --require-hashes -r requirements-dev.txt && python -m pytest)',
          '(cd ../MathPracsWebApp/backend/auth_challenge && pip install --require-hashes -r requirements-dev.txt && python -m pytest)',
          '(cd ../MathPracsWebApp/backend/verify_service_setup && pip install --require-hashes -r requirements-dev.txt && python -m pytest)',
          '(cd ../MathPracsWebApp/backend/alarm_notifier && pip install --require-hashes -r requirements-dev.txt && python -m pytest)',
          '(cd ../MathPracsWebApp/frontend && npm ci && npm test && npm run build)',
          'npm ci',
          'npm test',
          'npx cdk synth',
        ],
      }),
    });

    pipeline.addStage(new MathPracsWebAppStage(this, 'Beta', {
      env: { account: '655383751455', region: 'us-east-1' },
    }));

    pipeline.addStage(new MathPracsWebAppStage(this, 'Prod', {
      env: { account: '786802935034', region: 'us-east-1' },
    }));
  }
}
