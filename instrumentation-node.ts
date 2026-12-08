// Node.js-only startup work, loaded from instrumentation.ts.
// Brings the SQLite database up to date so a deploy can't serve pages against missing tables.
import fs from 'node:fs';
import path from 'node:path';
import Database from 'better-sqlite3';
import { drizzle } from 'drizzle-orm/better-sqlite3';
import { migrate } from 'drizzle-orm/better-sqlite3/migrator';

const file = path.resolve(/*turbopackIgnore: true*/ process.env.DATABASE_PATH || './data/fluxer-games.db');
fs.mkdirSync(path.dirname(file), { recursive: true });

const sqlite = new Database(file);
try {
  sqlite.pragma('journal_mode = WAL');
  migrate(drizzle(sqlite), { migrationsFolder: path.join(/*turbopackIgnore: true*/ process.cwd(), 'drizzle') });
} finally {
  sqlite.close();
}
