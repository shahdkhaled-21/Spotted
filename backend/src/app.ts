import cors from 'cors';
import express from 'express';
import path from 'node:path';
import type { Pool } from 'pg';
import type { Config } from './config';
import { errorHandler, notFoundHandler } from './errors';
import { requireAuth } from './middleware/auth';
import { authRouter } from './routes/auth';
import { createCrowdReportsRouter } from './routes/crowdReports';
import { healthRouter } from './routes/health';
import { createMeRouter } from './routes/savedplaces&comparisons';
import { venuesRouter } from './routes/venues';

export interface AppDeps {
  pool: Pool;
  config: Config;
  /** Clock used for "open now" and crowd staleness. Tests replace it. */
  now?: () => Date;
}

type Group = 'address' | 'opening_hours' | 'prices' | 'amenities' | 'contact' | 'photos';
const GROUPS: Group[] = ['address', 'opening_hours', 'prices', 'amenities', 'contact', 'photos'];
const GROUP_KEY: Record<Group, string> = {
  address: 'address',
  opening_hours: 'openingHours',
  prices: 'prices',
  amenities: 'amenities',
  contact: 'contact',
  photos: 'photos',
};

function qualityMap(rows: { field_group: Group; quality_label: string }[] | null) {
  const map: Record<string, string> = Object.fromEntries(GROUPS.map((g) => [GROUP_KEY[g], 'unavailable']));
  for (const r of rows ?? []) map[GROUP_KEY[r.field_group]] = r.quality_label;
  return map;
}

async function getVenueSummaries(pool: Pool, ids: number[]) {
  if (ids.length === 0) return [];
  const { rows } = await pool.query(
    `SELECT v.id, v.name, c.name AS category, v.latitude, v.longitude, v.price_level,
      COALESCE((SELECT array_agg(a.name ORDER BY a.name)
                FROM venue_amenities va JOIN amenities a ON a.id = va.amenity_id
                WHERE va.venue_id = v.id), '{}') AS amenities,
      (SELECT json_agg(json_build_object('field_group', dp.field_group, 'quality_label', dp.quality_label))
         FROM data_provenance dp WHERE dp.venue_id = v.id) AS provenance
     FROM venues v JOIN categories c ON c.id = v.category_id
     WHERE v.id = ANY($1)`,
    [ids]
  );
  return rows.map((r) => ({
    id: r.id,
    name: r.name,
    category: r.category,
    location: { latitude: r.latitude, longitude: r.longitude },
    priceLevel: r.price_level,
    amenities: r.amenities,
    quality: qualityMap(r.provenance),
    openNow: null,
  })) as any;
}

export function createApp({ pool, config, now = () => new Date() }: AppDeps) {
  const app = express();

  app.use(cors({ origin: config.frontendOrigins }));
  app.use(express.json({ limit: '100kb' }));

  // Placeholder photos used by the seed data (not real venue photos).
  app.use('/placeholders', express.static(path.resolve(process.cwd(), 'public/placeholders')));

  const api = express.Router();

  api.use('/health', healthRouter(pool));
  api.get('/categories', async (_req, res) => {
    const { rows } = await pool.query('SELECT id, name FROM categories ORDER BY name');
    res.json({ data: rows });
  });
  api.get('/amenities', async (_req, res) => {
    const { rows } = await pool.query('SELECT id, name FROM amenities ORDER BY name');
    res.json({ data: rows });
  });
  api.use('/auth', authRouter(pool, config));
  api.use(
    '/venues',
    createCrowdReportsRouter({
      pool,
      requireAuth: requireAuth(config.jwtSecret),
      staleMinutes: config.crowdStaleMinutes,
      now,
    })
  );
  api.use('/venues', venuesRouter(pool, config, now));
  api.use(
    '/me',
    createMeRouter({
      pool,
      requireAuth: requireAuth(config.jwtSecret),
      getVenueSummaries: (ids) => getVenueSummaries(pool, ids),
    })
  );

  // Mount at both /api and / to support all frontend configurations seamlessly
  app.use('/api', api);
  app.use(api);

  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}
