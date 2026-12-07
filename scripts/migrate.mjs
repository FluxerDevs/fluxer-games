// Applies the SQL migrations in ./drizzle to the SQLite database. Run on every deploy: `npm run db:migrate`.
import fs from 'node:fs';
import path from 'node:path';
import Database from 'better-sqlite3';
import { drizzle } from 'drizzle-orm/better-sqlite3';
import { migrate } from 'drizzle-orm/better-sqlite3/migrator';

const file = path.resolve(process.env.DATABASE_PATH || './data/fluxer-games.db');
fs.mkdirSync(path.dirname(file), { recursive: true });

const sqlite = new Database(file);
sqlite.pragma('journal_mode = WAL');
sqlite.pragma('foreign_keys = ON');
migrate(drizzle(sqlite), { migrationsFolder: './drizzle' });
sqlite.close();

console.log(`Database is up to date: ${file}`);
