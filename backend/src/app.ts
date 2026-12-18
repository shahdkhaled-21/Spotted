import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import path from 'node:path';
import type { Pool } from 'pg';
import { loadConfig, type Config } from './config';
import { createPool } from './db';
import { errorHandler, notFoundHandler } from './errors';
import { requireAuth } from './middleware/auth';
import { createLimiters, requireJsonBody } from './middleware/rateLimit';
import { requestLog } from './middleware/requestLog';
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
  /** One line per request in the console. Default: on, except when NODE_ENV is "test". */
  log?: boolean;
}

export function createApp({ pool, config, now = () => new Date(), log = config.nodeEnv !== 'test' }: AppDeps) {
  const app = express();
  const limiters = createLimiters(config);

  // Behind the host's load balancer the real visitor address is in X-Forwarded-For. Without this every
  // visitor would look like the same address and share one rate-limit counter.
  app.set('trust proxy', config.trustProxy);
  app.disable('x-powered-by');
  if (log) app.use(requestLog);

  // Security headers. Photos are loaded by the frontend from another origin, so they must be allowed cross-origin.
  app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
  app.use(cors({ origin: config.frontendOrigins }));
  app.use(express.json({ limit: '100kb' }));
  app.use(requireJsonBody);

  // Photos: the placeholders used by the seed data, and the team's own photos (backend/public/photos).
  app.use('/placeholders', express.static(path.resolve(process.cwd(), 'public/placeholders')));
  app.use('/photos', express.static(path.resolve(process.cwd(), 'public/photos'), { maxAge: '1d' }));

  // Every API endpoint lives under /api (see docs/api-contract.md).
  const api = express.Router();
  api.use('/health', healthRouter(pool)); // before the limiter: uptime checks must never be blocked
  api.use(limiters.general);
  api.use('/auth/register', limiters.register);
  api.use('/auth/login', limiters.login);
  api.use('/auth', authRouter(pool, config));
  api.use(catalogRouter(pool)); // /categories and /amenities
  // crowd reports first: it owns /venues/:id/crowd-reports; the venues router owns the rest of /venues
  api.use(
    '/venues',
    createCrowdReportsRouter({
      pool,
      requireAuth: requireAuth(config.jwtSecret),
      staleMinutes: config.crowdStaleMinutes,
      cooldownMinutes: config.crowdReportCooldownMinutes,
      now,
    }),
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

// Vercel's zero-config Express runtime imports src/app.ts and expects the Express app as the default export.
const defaultApp =
  process.env.VERCEL === '1'
    ? (() => {
        const config = loadConfig();
        const pool = createPool(config.databaseUrl);
        return createApp({ pool, config });
      })()
    : undefined;

export default defaultApp;