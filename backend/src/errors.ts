import type { NextFunction, Request, RequestHandler, Response } from 'express';
import { ZodError } from 'zod';

/**
 * Every error response has exactly this shape:
 * { "error": { "code": "...", "message": "...", "details": [ ... ] } }
 */
export class AppError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
    public details: unknown[] = [],
  ) {
    super(message);
  }
}

export const badRequest = (message: string, details: unknown[] = []) =>
  new AppError(400, 'VALIDATION_ERROR', message, details);
export const unauthorized = (message = 'Authentication required') =>
  new AppError(401, 'UNAUTHORIZED', message);
export const notFound = (message = 'Resource not found') => new AppError(404, 'NOT_FOUND', message);
export const conflict = (message: string) => new AppError(409, 'CONFLICT', message);
/** 429. `retryAfterSeconds` goes into details so the frontend can say when to try again. */
export const tooManyRequests = (message: string, retryAfterSeconds?: number) =>
  new AppError(429, 'RATE_LIMITED', message, retryAfterSeconds === undefined ? [] : [{ retryAfterSeconds }]);

function body(code: string, message: string, details: unknown[] = []) {
  return { error: { code, message, details } };
}

/** Turns a zod failure into the standard 400 error. */
export function fromZod(err: ZodError): AppError {
  return badRequest(
    'Invalid input',
    err.issues.map((i) => ({ field: i.path.join('.'), message: i.message })),
  );
}

export function notFoundHandler(_req: Request, res: Response) {
  res.status(404).json(body('NOT_FOUND', 'Route not found'));
}

// Express recognises error handlers by their 4 parameters, so keep `_next`.
export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction) {
  if (err instanceof AppError) {
    return res.status(err.status).json(body(err.code, err.message, err.details));
  }
  if (err instanceof ZodError) {
    const e = fromZod(err);
    return res.status(e.status).json(body(e.code, e.message, e.details));
  }
  // body-parser: malformed JSON, a body that is too big, an unsupported charset ...
  if (typeof err === 'object' && err !== null) {
    const e = err as { type?: string; status?: number };
    if (e.type === 'entity.parse.failed') {
      return res.status(400).json(body('VALIDATION_ERROR', 'Request body is not valid JSON'));
    }
    if (e.type === 'entity.too.large') {
      return res.status(413).json(body('VALIDATION_ERROR', 'The request body is too large'));
    }
    if (e.type === 'content.type.unsupported') {
      return res.status(415).json(body('VALIDATION_ERROR', 'The request body must be JSON (Content-Type: application/json)'));
    }
    if (e.type && typeof e.status === 'number' && e.status >= 400 && e.status < 500) {
      return res.status(e.status).json(body('VALIDATION_ERROR', 'The request body could not be read'));
    }
  }
  console.error(err); // details stay in the server log, never in the response
  return res.status(500).json(body('INTERNAL_ERROR', 'Something went wrong on the server'));
}

/** Lets route handlers be async: a rejected promise goes to errorHandler. */
export function asyncHandler(
  fn: (req: Request, res: Response, next: NextFunction) => Promise<unknown>,
): RequestHandler {
  return (req, res, next) => {
    fn(req, res, next).catch(next);
  };
}