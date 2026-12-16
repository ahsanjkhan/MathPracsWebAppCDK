import * as cdk from 'aws-cdk-lib';
import { Construct } from 'constructs';
import { MathPracsWebAppDnsStack } from './mathpracs-web-app-dns-stack';

export class MathPracsWebAppDnsStage extends cdk.Stage {
  constructor(scope: Construct, id: string, props?: cdk.StageProps) {
    super(scope, id, props);
    new MathPracsWebAppDnsStack(this, 'MathPracsWebAppDnsStack', {
      stackName: 'MathPracsWebAppDnsStack',
    });
  }
}
