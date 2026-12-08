import 'server-only';
import fs from 'node:fs';
import path from 'node:path';
import Database from 'better-sqlite3';
import { drizzle, type BetterSQLite3Database } from 'drizzle-orm/better-sqlite3';
import * as schema from './schema';

export const DATABASE_PATH = path.resolve(/*turbopackIgnore: true*/ process.env.DATABASE_PATH || './data/fluxer-games.db');

type Db = BetterSQLite3Database<typeof schema>;

const globalForDb = globalThis as unknown as { fluxerGamesDb?: Db };

function open(): Db {
  fs.mkdirSync(path.dirname(DATABASE_PATH), { recursive: true });
  const sqlite = new Database(DATABASE_PATH);
  sqlite.pragma('journal_mode = WAL');
  sqlite.pragma('foreign_keys = ON');
  sqlite.pragma('busy_timeout = 5000');
  return drizzle(sqlite, { schema });
}

/** One connection per server process (kept across hot reloads in development). */
export const db: Db = globalForDb.fluxerGamesDb ?? (globalForDb.fluxerGamesDb = open());

export * from './schema';
