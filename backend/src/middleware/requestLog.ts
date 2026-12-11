import type { RequestHandler } from 'express';

/**
 * One line per request: time, method, path, status, milliseconds.
 * The query string is NOT logged (it holds search words and the user's location), and neither are
 * bodies, tokens or IP addresses. /health is skipped so uptime checks do not fill the log.
 */
export const requestLog: RequestHandler = (req, res, next) => {
  const start = process.hrtime.bigint();
  res.on('finish', () => {
    const path = req.originalUrl.split('?')[0];
    if (path === '/api/health') return;
    const ms = Number(process.hrtime.bigint() - start) / 1e6;
    console.log(`${new Date().toISOString()} ${req.method} ${path} ${res.statusCode} ${ms.toFixed(0)}ms`);
  });
  next();
};