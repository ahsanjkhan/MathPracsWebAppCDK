import * as cdk from 'aws-cdk-lib';
import { Match, Template } from 'aws-cdk-lib/assertions';
import { MathPracsWebAppDnsStack } from '../lib/mathpracs-web-app-dns-stack';

const PROD_ACCOUNT = '786802935034';
const BETA_ACCOUNT = '655383751455';

const app = new cdk.App();
const stack = new MathPracsWebAppDnsStack(app, 'TestDnsStack', { env: { account: PROD_ACCOUNT, region: 'us-east-1' } });
const template = Template.fromStack(stack);

describe('MathPracsWebAppDnsStack', () => {
  test('creates the app.mathpracs.com hosted zone and keeps it if the stack is deleted', () => {
    template.resourceCountIs('AWS::Route53::HostedZone', 1);
    template.hasResource('AWS::Route53::HostedZone', {
      Properties: { Name: 'app.mathpracs.com.' },
      DeletionPolicy: 'Retain',
    });
  });

  test('lets only the Beta account assume the delegation role', () => {
    template.hasResourceProperties('AWS::IAM::Role', {
      RoleName: 'mathpracs-web-app-dns-delegation-role',
      AssumeRolePolicyDocument: {
        Statement: [
          Match.objectLike({
            Action: 'sts:AssumeRole',
            Principal: { AWS: { 'Fn::Join': ['', Match.arrayWith([Match.stringLikeRegexp(`:${BETA_ACCOUNT}:root`)])] } },
          }),
        ],
      },
    });
  });

  test('lets the delegation role change only the beta.app NS record', () => {
    template.hasResourceProperties('AWS::IAM::Policy', {
      PolicyDocument: {
        Statement: Match.arrayWith([
          Match.objectLike({
            Action: 'route53:ChangeResourceRecordSets',
            Condition: {
              'ForAllValues:StringEquals': {
                'route53:ChangeResourceRecordSetsRecordTypes': ['NS'],
                'route53:ChangeResourceRecordSetsActions': ['UPSERT', 'DELETE'],
                'route53:ChangeResourceRecordSetsNormalizedRecordNames': ['beta.app.mathpracs.com'],
              },
            },
          }),
        ]),
      },
    });
  });

  test('outputs the name servers and exports the hosted zone ID', () => {
    template.hasOutput('AppNameServers', {});
    template.hasOutput('AppHostedZoneId', { Export: { Name: 'MathPracsWebApp-AppHostedZone-Id' } });
  });
});
