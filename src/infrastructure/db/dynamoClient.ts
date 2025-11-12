import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient } from '@aws-sdk/lib-dynamodb';

const isOffline = process.env.IS_OFFLINE === 'true';

const ddb = new DynamoDBClient({
  region: process.env.AWS_REGION || 'us-east-1',
  endpoint: isOffline ? 'http://localhost:8000' : undefined
});

export const ddbDoc = DynamoDBDocumentClient.from(ddb);
export const APPOINTMENTS_TABLE = process.env.APPOINTMENTS_TABLE!;
