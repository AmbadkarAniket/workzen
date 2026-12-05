import { z } from 'zod';

export class HttpError extends Error {
  constructor(status, code, message) {
    super(message);
    Object.assign(this, { status, code });
  }
}

export const missing = () => new HttpError(404, 'NOT_FOUND', 'Record unavailable');
export const objectId = z.string().regex(/^[a-f0-9]{24}$/i);

export function validate(schema, input) {
  const result = schema.safeParse(input);
  if (!result.success) {
    throw new HttpError(400, 'INVALID_INPUT', 'Check: ' + result.error.issues.map(issue => issue.path.join('.') || issue.message).join(', '));
  }
  return result.data;
}

export function errorResponse(error, _request, response, next) {
  if (response.headersSent) return next(error);
  let failure;
  if (error instanceof HttpError) failure = error;
  else if (error.code === 11000) failure = new HttpError(409, 'CONFLICT', 'Record already exists');
  else if (error.type === 'entity.too.large') failure = new HttpError(413, 'TOO_LARGE', 'Request is too large');
  else if (error.type === 'entity.parse.failed') failure = new HttpError(400, 'INVALID_JSON', 'Invalid JSON body');
  else {
    console.error('Unhandled API error:', error.name);
    failure = new HttpError(500, 'INTERNAL_ERROR', 'Request failed');
  }
  response.status(failure.status).json({ error: { code: failure.code, message: failure.message } });
}
