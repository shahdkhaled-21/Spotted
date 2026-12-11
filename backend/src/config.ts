import dotenv from 'dotenv';
import { isLocalHost, parseDbUrl } from './lib/dbSafety';

dotenv.config();

/** After this many minutes a crowd report is marked "Out of date" (docs/requirements.md). */
export const DEFAULT_CROWD_STALE_MINUTES = 120;

export interface Limit {
  windowMs: number;
  max: number;
}

/** All settings come from environment variables (see .env.example). */
export interface Config {
  nodeEnv: string;
  isProduction: boolean;
  port: number;
  databaseUrl: string;
  jwtSecret: string;
  jwtExpiresIn: string;
  frontendOrigins: string[];
  crowdStaleMinutes: number;
  /** The same person cannot report the same place again before this many minutes have passed. */
  crowdReportCooldownMinutes: number;
  /** How many reverse proxies sit in front of the API (the host's load balancer is 1). */
  trustProxy: number;
  rateLimits: { enabled: boolean; general: Limit; login: Limit; register: Limit };
}

function required(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing environment variable ${name}. Copy .env.example to .env and fill it in.`);
  }
  return value;
}

function positive(name: string, fallback: number): number {
  const raw = process.env[name];
  if (raw === undefined || raw === '') return fallback;
  const n = Number(raw);
  if (!Number.isFinite(n) || n <= 0) throw new Error(`${name} must be a positive number.`);
  return n;
}

const MINUTE = 60_000;
/** Secrets that look like a copied example rather than a random value. */
const PLACEHOLDER_SECRET = /change[-_ ]?me|replace|your[-_ ]|example|secret-used-only|placeholder|password|dev-secret/i;

/** Stops the server from starting in production with an unsafe setting. */
function assertProductionSafe(c: Config): void {
  const problems: string[] = [];
  if (c.jwtSecret.length < 32) problems.push('JWT_SECRET must be at least 32 characters in production.');
  if (PLACEHOLDER_SECRET.test(c.jwtSecret)) problems.push('JWT_SECRET looks like an example value. Generate a fresh random one.');
  if (!process.env.CORS_ORIGIN) problems.push('CORS_ORIGIN must be set in production (the exact address of the frontend).');
  for (const o of c.frontendOrigins) {
    if (o === '*' || !o.startsWith('https://') || /localhost|127\.0\.0\.1/.test(o)) {
      problems.push(`CORS_ORIGIN "${o}" is not allowed in production: use the https:// address of the deployed frontend.`);
    }
  }
  const db = parseDbUrl(c.databaseUrl);
  if (!db || isLocalHost(db.host)) problems.push('DATABASE_URL must point at the production database, not at localhost.');
  if (process.env.ALLOW_DB_RESET === 'true') problems.push('ALLOW_DB_RESET must not be true in production.');
  if (process.env.RATE_LIMIT_DISABLED === 'true') problems.push('RATE_LIMIT_DISABLED must not be true in production.');
  if (problems.length > 0) {
    throw new Error(`Unsafe production configuration:\n - ${problems.join('\n - ')}`);
  }
}

export function loadConfig(): Config {
  const jwtSecret = required('JWT_SECRET');
  if (jwtSecret.length < 16) {
    throw new Error('JWT_SECRET is too short. Use a long random string.');
  }
  const crowdStaleMinutes = Number(process.env.CROWD_STALE_MINUTES ?? DEFAULT_CROWD_STALE_MINUTES);
  if (!Number.isFinite(crowdStaleMinutes) || crowdStaleMinutes <= 0) {
    throw new Error('CROWD_STALE_MINUTES must be a positive number of minutes.');
  }
  const nodeEnv = process.env.NODE_ENV ?? 'development';
  const isProduction = nodeEnv === 'production';
  const trustProxy = Number(process.env.TRUST_PROXY ?? (isProduction ? 1 : 0));
  if (!Number.isInteger(trustProxy) || trustProxy < 0) throw new Error('TRUST_PROXY must be 0 or a whole number.');

  const config: Config = {
    nodeEnv,
    isProduction,
    port: Number(process.env.PORT ?? 4000),
    databaseUrl: required('DATABASE_URL'),
    jwtSecret,
    jwtExpiresIn: process.env.JWT_EXPIRES_IN ?? '7d',
    // The contract calls it CORS_ORIGIN; FRONTEND_ORIGIN (Milestone 1 name) still works.
    // A trailing "/" would never match the browser's Origin header, so it is removed.
    frontendOrigins: (process.env.CORS_ORIGIN ?? process.env.FRONTEND_ORIGIN ?? 'http://localhost:5173')
      .split(',')
      .map((s) => s.trim().replace(/\/+$/, ''))
      .filter(Boolean),
    crowdStaleMinutes,
    crowdReportCooldownMinutes: positive('CROWD_REPORT_COOLDOWN_MINUTES', 10),
    trustProxy,
    rateLimits: {
      enabled: process.env.RATE_LIMIT_DISABLED !== 'true',
      // Per IP address. Many testers can share one Wi-Fi network, so the general limit is generous.
      general: { windowMs: 15 * MINUTE, max: positive('RATE_LIMIT_GENERAL_MAX', 1000) },
      // Counts FAILED logins only (a correct password does not use up the allowance).
      login: { windowMs: 15 * MINUTE, max: positive('RATE_LIMIT_LOGIN_MAX', 10) },
      register: { windowMs: 60 * MINUTE, max: positive('RATE_LIMIT_REGISTER_MAX', 5) },
    },
  };
  if (isProduction) assertProductionSafe(config);
  return config;
}