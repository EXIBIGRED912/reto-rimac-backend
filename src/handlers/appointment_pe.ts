import type { SQSEvent } from 'aws-lambda';
import { EventBridgeClient, PutEventsCommand } from '@aws-sdk/client-eventbridge';

const eb = new EventBridgeClient({});

function parseBody(body: string) {
  const obj = JSON.parse(body);

  if (obj && typeof obj === 'object' && 'Message' in obj) {
    return JSON.parse((obj as any).Message);
  }

  return obj;
}

export const handler = async (event: SQSEvent) => {
  for (const r of event.Records) {
    const payload = parseBody(r.body);
    console.log('[PE] payload:', payload);

    await eb.send(new PutEventsCommand({
      Entries: [{
        Source: 'rimac.appointments',
        DetailType: 'AppointmentCompleted',
        Detail: JSON.stringify({
          insuredId: payload.insuredId,
          requestId: payload.requestId,
          scheduleId: payload.scheduleId,
          countryISO: payload.countryISO,
          region: 'PE'
        })
      }]
    }));
  }
  return { ok: true };
};
