import { Router } from 'express';
import type { Pool } from 'pg';
import { AppError } from '../errors';

/** GET /health: proves the API is up AND the database answers. */
export function healthRouter(pool: Pool) {
  const router = Router();
  router.get('/', async (_req, res) => {
    try {
      await pool.query('SELECT 1');
    } catch {
      throw new AppError(503, 'DATABASE_UNAVAILABLE', 'Cannot reach the database');
    }
    res.json({ status: 'ok' });
  });
  return router;
}
