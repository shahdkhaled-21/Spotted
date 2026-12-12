import { describe, expect, it } from 'vitest';
import { isLocalHost, isSameDatabase, parseDbUrl } from '../src/lib/dbSafety';

// Dummy URLs only. Nothing here opens a database connection.
const url = (host: string, name: string, port = ':5432') =>
  `postgresql://u:p@${host}${port}/${name}`;

const dev = url('localhost', 'spotted_dev');

describe('isLocalHost', () => {
  it.each(['localhost', '127.0.0.1'])('accepts %s', (host) => {
    expect(isLocalHost(host)).toBe(true);
  });

  it.each(['example.com', 'localhost.evil.com', '127.0.0.1.nip.io'])('refuses %s', (host) => {
    expect(isLocalHost(parseDbUrl(url(host, 'spotted_test'))!.host)).toBe(false);
  });
});

describe('isSameDatabase (true means refuse)', () => {
  it('refuses an unparsable URL', () => {
    expect(isSameDatabase('not a url', dev)).toBe(true);
    expect(isSameDatabase(dev, 'not a url')).toBe(true);
  });

  it('refuses a URL equal to DATABASE_URL', () => {
    expect(isSameDatabase(dev, dev)).toBe(true);
  });

  it('refuses a URL equal to PRODUCTION_DATABASE_URL', () => {
    const prod = url('db.example.com', 'spotted');
    expect(isSameDatabase(prod, prod)).toBe(true);
  });

  it('treats a missing port as 5432', () => {
    expect(isSameDatabase(url('localhost', 'spotted_dev', ''), dev)).toBe(true);
  });

  it('treats localhost and 127.0.0.1 as the same server', () => {
    expect(isSameDatabase(url('127.0.0.1', 'spotted_dev'), dev)).toBe(true);
  });

  it.each(['localhost', '127.0.0.1'])('accepts %s with a different database name', (host) => {
    expect(isSameDatabase(url(host, 'spotted_test'), dev)).toBe(false);
  });
});
