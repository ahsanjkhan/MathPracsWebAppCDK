import * as cdk from 'aws-cdk-lib';
import { Construct } from 'constructs';
import { MathPracsWebAppStack } from './mathpracs-web-app-stack';

export interface MathPracsWebAppStageProps extends cdk.StageProps {
  webAppEnabled: boolean;
}

export class MathPracsWebAppStage extends cdk.Stage {
  constructor(scope: Construct, id: string, props: MathPracsWebAppStageProps) {
    super(scope, id, props);
    new MathPracsWebAppStack(this, 'MathPracsWebAppStack', {
      stackName: 'MathPracsWebAppStack',
      webAppEnabled: props.webAppEnabled,
    });
  }
}
