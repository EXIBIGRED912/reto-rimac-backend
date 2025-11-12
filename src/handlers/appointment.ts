import type { APIGatewayProxyHandlerV2 } from 'aws-lambda';
import Ajv from 'ajv';
import addFormats from 'ajv-formats';
import { createAppointmentSchema } from '../infrastructure/validation/schemas';
import { AppointmentService } from '../application/services/AppointmentService';
import { ok, created, badRequest, serverError } from '../infrastructure/http/apiResponses';
import { CreateAppointmentDto } from '../domain/dto/CreateAppointmentDto';

const ajv = new Ajv({ allErrors: true }); addFormats(ajv);


const validateCreate = ajv.compile<CreateAppointmentDto>(createAppointmentSchema as any);

const service = new AppointmentService();

export const handler: APIGatewayProxyHandlerV2 = async (event) => {
  try {
    const { method } = event.requestContext.http;

    if (method === 'POST' && event.rawPath.endsWith('/appointments')) {
      const data = event.body ? JSON.parse(event.body) : undefined;

      if (!validateCreate(data)) {
        const errs = validateCreate.errors?.map(e => e.message).join(', ') || 'Payload inválido';
        return badRequest('Payload inválido: ' + errs);
      }

    const result = await service.createPending(data);
      return created(result);
    }

    if (method === 'GET' && event.pathParameters?.insuredId) {
      const { insuredId } = event.pathParameters;
      if (!/^[0-9]{5}$/.test(insuredId)) return badRequest('insuredId debe ser 5 dígitos');
      const items = await service.listByInsured(insuredId);
      return ok(items);
    }

    return badRequest('Ruta no soportada');
  } catch (err) {
    console.error(err);
    return serverError();
  }
};
