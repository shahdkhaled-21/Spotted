import { createApp } from './app';
import { loadConfig } from './config';
import { createPool } from './db';

const config = loadConfig(); // in production this refuses to start with an unsafe setting
const pool = createPool(config.databaseUrl);

/** The development account has a published password. It must never exist in production. */
async function assertNoDevAccount() {
  try {
    const { rowCount } = await pool.query("SELECT 1 FROM users WHERE email = 'dev@spotted.example'");
    if (rowCount) {
      console.error('Refusing to start: the development account dev@spotted.example exists in this production database. Delete it first.');
      process.exit(1);
    }
  } catch (err) {
    // The database may not be ready yet; the health endpoint will report that. Do not block the start.
    console.warn('Could not check for the development account:', (err as Error).message);
  }
}

async function main() {
  if (config.isProduction) await assertNoDevAccount();
  const app = createApp({ pool, config });
  const server = app.listen(config.port, () => {
    console.log(`Spotted API listening on port ${config.port} (${config.nodeEnv})`);
  });

  // Hosts stop a service with SIGTERM: finish the requests in progress, close the pool, exit.
  let stopping = false;
  const stop = (signal: string) => {
    if (stopping) return;
    stopping = true;
    console.log(`${signal} received, shutting down.`);
    const force = setTimeout(() => process.exit(1), 10_000);
    force.unref();
    server.close(() => pool.end().then(() => process.exit(0)));
  };
  for (const signal of ['SIGINT', 'SIGTERM'] as const) process.on(signal, () => stop(signal));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});