import * as cdk from 'aws-cdk-lib';
import * as iam from 'aws-cdk-lib/aws-iam';
import * as route53 from 'aws-cdk-lib/aws-route53';
import { Construct } from 'constructs';
import {
  APP_DOMAIN_NAME,
  APP_HOSTED_ZONE_ID,
  APP_HOSTED_ZONE_ID_EXPORT_NAME,
  BETA_APP_DOMAIN_NAME,
  CFN_OUTPUT_APP_HOSTED_ZONE_ID_DESCRIPTION,
  CFN_OUTPUT_APP_HOSTED_ZONE_ID_ID,
  CFN_OUTPUT_APP_NAME_SERVERS_DESCRIPTION,
  CFN_OUTPUT_APP_NAME_SERVERS_ID,
  DNS_DELEGATION_ROLE_ID,
  DNS_DELEGATION_ROLE_NAME,
  DNS_DELEGATION_TRUSTED_ACCOUNT,
} from '../config/constants';

export class MathPracsWebAppDnsStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props);

    const appHostedZone = new route53.PublicHostedZone(this, APP_HOSTED_ZONE_ID, {
      zoneName: APP_DOMAIN_NAME,
    });
    appHostedZone.applyRemovalPolicy(cdk.RemovalPolicy.RETAIN);

    const dnsDelegationRole = new iam.Role(this, DNS_DELEGATION_ROLE_ID, {
      roleName: DNS_DELEGATION_ROLE_NAME,
      assumedBy: new iam.AccountPrincipal(DNS_DELEGATION_TRUSTED_ACCOUNT),
    });
    appHostedZone.grantDelegation(dnsDelegationRole, {
      delegatedZoneNames: [BETA_APP_DOMAIN_NAME],
    });

    new cdk.CfnOutput(this, CFN_OUTPUT_APP_NAME_SERVERS_ID, {
      value: cdk.Fn.join(', ', appHostedZone.hostedZoneNameServers!),
      description: CFN_OUTPUT_APP_NAME_SERVERS_DESCRIPTION,
    });

    new cdk.CfnOutput(this, CFN_OUTPUT_APP_HOSTED_ZONE_ID_ID, {
      value: appHostedZone.hostedZoneId,
      description: CFN_OUTPUT_APP_HOSTED_ZONE_ID_DESCRIPTION,
      exportName: APP_HOSTED_ZONE_ID_EXPORT_NAME,
    });
  }
}
