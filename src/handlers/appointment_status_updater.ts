import type { SQSEvent } from 'aws-lambda';
import { UpdateCommand } from '@aws-sdk/lib-dynamodb';
import { ddbDoc, APPOINTMENTS_TABLE } from '../infrastructure/db/dynamoClient';

export const handler = async (event: SQSEvent) => {
  for (const r of event.Records) {
    const ev = JSON.parse(r.body);     
    const detail = ev.detail || {};     

    if (!detail.insuredId || !detail.requestId) {
      console.warn('Evento inválido:', ev);
      continue;
    }

    await ddbDoc.send(new UpdateCommand({
      TableName: APPOINTMENTS_TABLE,
      Key: { insuredId: detail.insuredId, requestId: detail.requestId },
      UpdateExpression: 'SET #s = :completed, updatedAt = :now',
      ExpressionAttributeNames: { '#s': 'status' },
      ExpressionAttributeValues: { ':completed': 'completed', ':now': new Date().toISOString() }
    }));
  }
  return { ok: true };
};
