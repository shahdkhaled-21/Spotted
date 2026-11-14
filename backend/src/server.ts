import { Pool } from 'pg';
import { createApp } from './app';
import { loadConfig } from './config';

const config = loadConfig();
const pool = new Pool({ connectionString: config.databaseUrl });
const app = createApp({ pool, config });

const server = app.listen(config.port, () => {
  console.log(`Spotted API listening on http://localhost:${config.port}`);
});

// Close the HTTP server and the database pool cleanly on Ctrl+C.
for (const signal of ['SIGINT', 'SIGTERM'] as const) {
  process.on(signal, () => {
    server.close(() => pool.end().then(() => process.exit(0)));
  });
}
