import type {} from '../src/types/express';
import { createApp } from '../src/app';
import { loadConfig } from '../src/config';
import { createPool } from '../src/db';

const config = loadConfig();
const pool = createPool(config.databaseUrl);
const app = createApp({ pool, config });

export default app;
