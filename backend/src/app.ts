import cors from 'cors';
import express from 'express';
import path from 'node:path';
import type { Pool } from 'pg';
import type { Config } from './config';
import { errorHandler, notFoundHandler } from './errors';
import { requireAuth } from './middleware/auth';
import { authRouter } from './routes/auth';
import { catalogRouter } from './routes/catalog';
import { createCrowdReportsRouter } from './routes/crowdReports';
import { healthRouter } from './routes/health';
import { createMeRouter } from './routes/me';
import { getVenueSummaries, venuesRouter } from './routes/venues';

export interface AppDeps {
  pool: Pool;
  config: Config;
  /** Clock used for "open now" and crowd staleness. Tests replace it. */
  now?: () => Date;
}

export function createApp({ pool, config, now = () => new Date() }: AppDeps) {
  const app = express();

  app.use(cors({ origin: config.frontendOrigins }));
  app.use(express.json({ limit: '100kb' }));

  // Placeholder photos used by the seed data (not real venue photos).
  app.use('/placeholders', express.static(path.resolve(process.cwd(), 'public/placeholders')));

  // Every API endpoint lives under /api (see docs/api-contract.md).
  const api = express.Router();
  api.use('/health', healthRouter(pool));
  api.use('/auth', authRouter(pool, config));
  api.use(catalogRouter(pool)); // /categories and /amenities
  // crowd reports first: it owns /venues/:id/crowd-reports; the venues router owns the rest of /venues
  api.use(
    '/venues',
    createCrowdReportsRouter({ pool, requireAuth: requireAuth(config.jwtSecret), staleMinutes: config.crowdStaleMinutes, now }),
  );
  api.use('/venues', venuesRouter(pool, config, now));
  api.use(
    '/me',
    createMeRouter({
      pool,
      requireAuth: requireAuth(config.jwtSecret),
      getVenueSummaries: (ids) => getVenueSummaries(pool, ids, now, config.crowdStaleMinutes),
      staleMinutes: config.crowdStaleMinutes,
      now,
    }),
  );
  app.use('/api', api);

  // Anything else, including the old paths without /api, is a 404.
  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}