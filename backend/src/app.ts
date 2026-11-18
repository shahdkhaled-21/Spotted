import cors from 'cors';
import express from 'express';
import path from 'node:path';
import type { Pool } from 'pg';
import type { Config } from './config';
import { errorHandler, notFoundHandler } from './errors';
import { authRouter } from './routes/auth';
import { healthRouter } from './routes/health';
import { venuesRouter } from './routes/venues';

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

  app.use('/health', healthRouter(pool));
  app.use('/auth', authRouter(pool, config));
  app.use('/venues', venuesRouter(pool, config, now));

  // --- Person 3 (Nesma) mounts here --------------------------------------
  //   app.use('/me', requireAuth(config.jwtSecret), meRouter(pool));
  //   crowd reports live under /venues/:id/crowd-reports (add them to the
  //   venues router, or mount a router before the venues router above).
  // -------------------------------------------------------------------------

  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}
