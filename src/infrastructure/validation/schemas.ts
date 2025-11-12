export const createAppointmentSchema = {
  type: 'object',
  required: ['insuredId', 'scheduleId', 'countryISO'],
  additionalProperties: false,
  properties: {
    insuredId: { type: 'string', pattern: '^[0-9]{5}$' },
    scheduleId: { type: 'number' },
    countryISO: { type: 'string', enum: ['PE', 'CL'] }
  }
};
