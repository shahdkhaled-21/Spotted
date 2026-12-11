import type { NextFunction, Request, RequestHandler, Response } from 'express';
import { rateLimit } from 'express-rate-limit';
import type { Config, Limit } from '../config';
import { tooManyRequests } from '../errors';

/** The counters live in memory, so they restart with the server. That is fine for one API instance. */
function limiter(limit: Limit, message: string, extra: { skipSuccessfulRequests?: boolean } = {}): RequestHandler {
  return rateLimit({
    windowMs: limit.windowMs,
    limit: limit.max,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    skipSuccessfulRequests: extra.skipSuccessfulRequests ?? false,
    handler: (req: Request, res: Response, next: NextFunction) => {
      const reset = (req as Request & { rateLimit?: { resetTime?: Date } }).rateLimit?.resetTime;
      const seconds = Math.max(1, Math.ceil(((reset?.getTime() ?? Date.now() + limit.windowMs) - Date.now()) / 1000));
      res.set('Retry-After', String(seconds));
      next(tooManyRequests(message, seconds));
    },
  });
}

const pass: RequestHandler = (_req, _res, next) => next();

export interface Limiters {
  general: RequestHandler;
  login: RequestHandler;
  register: RequestHandler;
}

/** One set of limiters per app (so every test app starts with empty counters). */
export function createLimiters(config: Config): Limiters {
  if (!config.rateLimits.enabled) return { general: pass, login: pass, register: pass };
  const { general, login, register } = config.rateLimits;
  return {
    general: limiter(general, 'Too many requests. Please wait a little and try again.'),
    // skipSuccessfulRequests: only wrong passwords count, so normal use never hits this limit.
    login: limiter(login, 'Too many failed login attempts. Please wait a few minutes and try again.', { skipSuccessfulRequests: true }),
    register: limiter(register, 'Too many accounts were created from this network. Please try again later.'),
  };
}

/** POST, PUT and PATCH bodies must be JSON (the API is JSON only). A request without a body is fine. */
export const requireJsonBody: RequestHandler = (req, _res, next) => {
  const hasBody = Number(req.headers['content-length'] ?? 0) > 0 || req.headers['transfer-encoding'] !== undefined;
  if (['POST', 'PUT', 'PATCH'].includes(req.method) && hasBody && !req.is('application/json')) {
    return next(Object.assign(new Error('unsupported content type'), { type: 'content.type.unsupported', status: 415 }));
  }
  next();
};