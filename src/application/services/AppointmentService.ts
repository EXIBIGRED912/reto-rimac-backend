import { PutCommand, QueryCommand, UpdateCommand } from '@aws-sdk/lib-dynamodb';
import { SNSClient, PublishCommand } from '@aws-sdk/client-sns';
import { v4 as uuid } from 'uuid';
import { ddbDoc, APPOINTMENTS_TABLE } from '../../infrastructure/db/dynamoClient';

const sns = new SNSClient({});

export class AppointmentService {
  async createPending(input: { insuredId: string; scheduleId: number; countryISO: 'PE' | 'CL' }) {
    const now = new Date().toISOString();
    const requestId = uuid();


    await ddbDoc.send(new PutCommand({
      TableName: APPOINTMENTS_TABLE,
      Item: {
        insuredId: input.insuredId,
        requestId,
        scheduleId: input.scheduleId,
        countryISO: input.countryISO,
        status: 'pending',
        createdAt: now,
        updatedAt: now
      }
    }));


    const TopicArn = process.env.APPOINTMENTS_TOPIC_ARN;
    if (TopicArn) {
      await sns.send(new PublishCommand({
        TopicArn,
        Message: JSON.stringify({
          insuredId: input.insuredId,
          requestId,
          scheduleId: input.scheduleId,
          countryISO: input.countryISO
        }),
        MessageAttributes: {
          countryISO: { DataType: 'String', StringValue: input.countryISO }
        }
      }));
    }

    return { requestId, status: 'pending', message: 'Agendamiento en proceso' };
  }

  async listByInsured(insuredId: string) {
    const res = await ddbDoc.send(new QueryCommand({
      TableName: APPOINTMENTS_TABLE,
      KeyConditionExpression: 'insuredId = :id',
      ExpressionAttributeValues: { ':id': insuredId }
    }));
    return res.Items ?? [];
  }

  async markCompleted(insuredId: string, requestId: string) {
    await ddbDoc.send(new UpdateCommand({
      TableName: APPOINTMENTS_TABLE,
      Key: { insuredId, requestId },
      UpdateExpression: 'SET #s = :completed, updatedAt = :now',
      ExpressionAttributeNames: { '#s': 'status' },
      ExpressionAttributeValues: { ':completed': 'completed', ':now': new Date().toISOString() }
    }));
  }
}
