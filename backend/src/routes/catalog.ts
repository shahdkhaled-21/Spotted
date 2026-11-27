import { Router } from 'express';
import type { Pool } from 'pg';

/**
 * GET /categories and GET /amenities: the lists the filter panel needs.
 * Both return { data: [{ id, name }] } sorted by name.
 */
export function catalogRouter(pool: Pool) {
  const router = Router();

  router.get('/categories', async (_req, res) => {
    const { rows } = await pool.query('SELECT id, name FROM categories ORDER BY name');
    res.json({ data: rows });
  });

  router.get('/amenities', async (_req, res) => {
    const { rows } = await pool.query('SELECT id, name FROM amenities ORDER BY name');
    res.json({ data: rows });
  });

  return router;
}