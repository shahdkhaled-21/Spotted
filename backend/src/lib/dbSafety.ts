// Safety rules for anything that can WRITE to or WIPE a database (db-setup, the importer, the test suite).
// Pure functions, so they are unit-tested without a database (tests/security.test.ts).

export interface DbTarget {
  host: string;
  port: string;
  name: string;
}

/** Reads host, port and database name from a connection string. Returns null if it is not a URL. */
export function parseDbUrl(url: string | undefined): DbTarget | null {
  if (!url) return null;
  try {
    const u = new URL(url);
    return { host: u.hostname.toLowerCase(), port: u.port || '5432', name: decodeURIComponent(u.pathname.replace(/^\//, '')) };
  } catch {
    return null;
  }
}

/** True when both strings point at the same server and database (user, password and ?options are ignored). */
export function sameDatabase(a: string | undefined, b: string | undefined): boolean {
  const x = parseDbUrl(a);
  const y = parseDbUrl(b);
  return !!x && !!y && x.host === y.host && x.port === y.port && x.name === y.name;
}

export function isLocalHost(host: string): boolean {
  return host === 'localhost' || host === '127.0.0.1' || host === '::1' || host === '[::1]';
}

export function isSameDatabase(a: string | undefined, b: string | undefined): boolean {
  const x = parseDbUrl(a);
  const y = parseDbUrl(b);
  // Fail closed: an unparsable URL counts as the same database.
  if (!x || !y) return true;
  const server = (host: string) => (isLocalHost(host) ? 'localhost' : host);
  return server(x.host) === server(y.host) && x.port === y.port && x.name === y.name;
}

type Env = Record<string, string | undefined>;

/**
 * Why this database counts as PRODUCTION, or null if it does not.
 * A database is production when NODE_ENV=production, or when it is the address in
 * PRODUCTION_DATABASE_URL (put that in your LOCAL backend/.env so a laptop command can never hit it).
 */
export function productionReason(url: string | undefined, env: Env): string | null {
  if (env.NODE_ENV === 'production') return 'NODE_ENV is "production"';
  if (sameDatabase(url, env.PRODUCTION_DATABASE_URL)) return 'DATABASE_URL is the same database as PRODUCTION_DATABASE_URL';
  return null;
}

/**
 * Decides which database the test suite may use, or throws. Returns undefined when no database is configured
 * (tests that need none still run).
 *  - never in production, never the PRODUCTION_DATABASE_URL database;
 *  - TEST_DATABASE_URL wins over DATABASE_URL;
 *  - a remote DATABASE_URL is refused unless it was given as TEST_DATABASE_URL on purpose.
 */
export function chooseTestDatabase(env: Env): string | undefined {
  if (env.NODE_ENV === 'production') throw new Error('Refusing to run the tests with NODE_ENV=production.');
  const test = env.TEST_DATABASE_URL;
  const chosen = test || env.DATABASE_URL;
  if (!chosen) return undefined;
  if (sameDatabase(chosen, env.PRODUCTION_DATABASE_URL)) {
    throw new Error('Refusing to run the tests: the database is the production database (PRODUCTION_DATABASE_URL).');
  }
  const target = parseDbUrl(chosen);
  if (!test && target && !isLocalHost(target.host)) {
    throw new Error(
      `Refusing to run the tests against ${target.host}: DATABASE_URL is not a local database. ` +
        'Set TEST_DATABASE_URL to the database that is meant for tests.',
    );
  }
  return chosen;
}

/**
 * Throws when schema.sql (which DROPS every Spotted table) must not run.
 *  - production: never on a database that already has tables, and never together with the placeholder seed;
 *  - anywhere else: only with ALLOW_DB_RESET=true when tables already exist (an empty database is always fine).
 */
export function assertCanApplySchema(opts: { url: string | undefined; env: Env; hasTables: boolean; withSeed: boolean }): void {
  const { url, env, hasTables, withSeed } = opts;
  const prod = productionReason(url, env);
  if (prod) {
    if (hasTables) throw new Error(`Refusing to recreate the schema: ${prod}, and this database already has tables. Production is never reset.`);
    if (withSeed) throw new Error(`Refusing to load the placeholder seed: ${prod}. Use "npm run db:schema" and then the real data import.`);
    return;
  }
  if (hasTables && env.ALLOW_DB_RESET !== 'true') {
    throw new Error(
      'This database already has Spotted tables, and recreating the schema deletes all of them. ' +
        'If that is what you want on a DEVELOPMENT database, set ALLOW_DB_RESET=true (in backend/.env or for this command) and run again.',
    );
  }
}