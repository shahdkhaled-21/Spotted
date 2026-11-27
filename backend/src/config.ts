import dotenv from 'dotenv';

dotenv.config();

/** After this many minutes a crowd report is marked "Out of date" (docs/requirements.md). */
export const DEFAULT_CROWD_STALE_MINUTES = 120;

/** All settings come from environment variables (see .env.example). */
export interface Config {
  port: number;
  databaseUrl: string;
  jwtSecret: string;
  jwtExpiresIn: string;
  frontendOrigins: string[];
  crowdStaleMinutes: number;
}

function required(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing environment variable ${name}. Copy .env.example to .env and fill it in.`);
  }
  return value;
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
  return {
    port: Number(process.env.PORT ?? 4000),
    databaseUrl: required('DATABASE_URL'),
    jwtSecret,
    jwtExpiresIn: process.env.JWT_EXPIRES_IN ?? '7d',
    // The contract calls it CORS_ORIGIN; FRONTEND_ORIGIN (Milestone 1 name) still works.
    frontendOrigins: (process.env.CORS_ORIGIN ?? process.env.FRONTEND_ORIGIN ?? 'http://localhost:5173')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean),
    crowdStaleMinutes,
  };
}