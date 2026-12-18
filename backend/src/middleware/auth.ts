import type { NextFunction, Request, Response } from 'express';
import type {} from '../types/express';
import jwt from 'jsonwebtoken';
import { unauthorized } from '../errors';

/**
 * Requires "Authorization: Bearer <token>". On success the user id is placed
 * in req.user.id (and res.locals.userId) as a number. Used by every /me route and by the
 * crowd-report POST (owned by Person 3).
 */
export function requireAuth(jwtSecret: string) {
  return (req: Request, res: Response, next: NextFunction) => {
    const header = req.headers.authorization;
    if (!header || !header.startsWith('Bearer ')) {
      return next(unauthorized());
    }
    try {
      const payload = jwt.verify(header.slice(7), jwtSecret);
      const sub = typeof payload === 'object' ? payload.sub : undefined;
      const userId = Number(sub);
      if (!Number.isInteger(userId)) throw new Error('bad subject');
      res.locals.userId = userId;
      req.user = { id: userId };
      next();
    } catch {
      next(unauthorized('Invalid or expired token'));
    }
  };
}