export const ok = (body: unknown) => ({ statusCode: 200, body: JSON.stringify(body) });
export const created = (body: unknown) => ({ statusCode: 201, body: JSON.stringify(body) });
export const badRequest = (message: string) => ({ statusCode: 400, body: JSON.stringify({ message }) });
export const serverError = (message = 'Internal Server Error') => ({ statusCode: 500, body: JSON.stringify({ message }) });
