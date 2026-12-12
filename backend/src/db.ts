import { Pool } from 'pg';
import { parseDbUrl, isLocalHost } from './lib/dbSafety';

/**
 * Returns the connection string to use. For a database that is not on this computer the connection must be
 * encrypted AND the server certificate checked (sslmode=verify-full). "require", "prefer" and "verify-ca"
 * are upgraded to verify-full. "disable" and "no-verify" are left alone, so that is a deliberate choice.
 */
export function withSecureSsl(url: string): string {
  const target = parseDbUrl(url);
  if (!target || isLocalHost(target.host)) return url;
  const u = new URL(url);
  const mode = u.searchParams.get('sslmode');
  if (mode === 'disable' || mode === 'no-verify') return url;
  u.searchParams.set('sslmode', 'verify-full');
  return u.toString();
}

/** One place that creates the pool, used by the server and by the scripts. */
export function createPool(databaseUrl: string): Pool {
  const pool = new Pool({ connectionString: withSecureSsl(databaseUrl) });
  // A cloud database closes idle connections now and then. Without this handler Node would crash on that error.
  pool.on('error', (err) => console.error('Idle database connection error:', err.message));
  return pool;
}