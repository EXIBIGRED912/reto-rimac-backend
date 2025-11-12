// serverless.ts
import type { AWS } from '@serverless/typescript';

const config: AWS = {
  service: 'rimac-appointments',
  frameworkVersion: '3',
  plugins: [
    'serverless-esbuild',
    'serverless-iam-roles-per-function',
    'serverless-offline'     
  ],
  provider: {
    name: 'aws',
    runtime: 'nodejs22.x',
    region: 'us-east-1',
    stage: 'dev',
    httpApi: { cors: true },
    environment: {
      APPOINTMENTS_TABLE: '${self:service}-${sls:stage}-appointments'
    }
  },
  functions: {
    appointment: {
      handler: 'src/handlers/appointment.handler',
      events: [
        { httpApi: { method: 'POST', path: '/appointments' } },
        { httpApi: { method: 'GET',  path: '/insured/{insuredId}' } }
      ],
      iamRoleStatements: [
        {
          Effect: 'Allow',
          Action: ['dynamodb:PutItem', 'dynamodb:Query'],
          Resource: [
            { 'Fn::GetAtt': ['AppointmentsTable', 'Arn'] },
            { 'Fn::Join': ['', [{ 'Fn::GetAtt': ['AppointmentsTable', 'Arn'] }, '/index/*']] }
          ]
        }
      ]
    }
  },
  resources: {
    Resources: {
      AppointmentsTable: {
        Type: 'AWS::DynamoDB::Table',
        Properties: {
          TableName: '${self:provider.environment.APPOINTMENTS_TABLE}',
          BillingMode: 'PAY_PER_REQUEST',
          AttributeDefinitions: [
            { AttributeName: 'insuredId', AttributeType: 'S' },
            { AttributeName: 'requestId', AttributeType: 'S' }
          ],
          KeySchema: [
            { AttributeName: 'insuredId', KeyType: 'HASH' },
            { AttributeName: 'requestId', KeyType: 'RANGE' }
          ]
        }
      }
    }
  },
  custom: {
    esbuild: { bundle: true, minify: true, sourcemap: true, target: 'node22', platform: 'node' }
  }
};

export default config;
