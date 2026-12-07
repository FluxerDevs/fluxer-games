import { sql } from 'drizzle-orm';
import { index, integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';

const now = sql`(unixepoch() * 1000)`;

export const users = sqliteTable('users', {
  /** Fluxer user id (snowflake string). */
  id: text('id').primaryKey(),
  /** Null until the person signs in for the first time. */
  username: text('username'),
  avatar: text('avatar'),
  role: text('role', { enum: ['user', 'moderator'] }).notNull().default('user'),
  blocked: integer('blocked', { mode: 'boolean' }).notNull().default(false),
  createdAt: integer('created_at', { mode: 'timestamp_ms' }).notNull().default(now),
  lastLoginAt: integer('last_login_at', { mode: 'timestamp_ms' }),
});

export const sessions = sqliteTable(
  'sessions',
  {
    /** sha256 of the token stored in the cookie, so a leaked database can't be used to sign in. */
    id: text('id').primaryKey(),
    userId: text('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    expiresAt: integer('expires_at', { mode: 'timestamp_ms' }).notNull(),
    createdAt: integer('created_at', { mode: 'timestamp_ms' }).notNull().default(now),
  },
  (t) => [index('sessions_user_idx').on(t.userId)],
);

export const communityStatuses = ['pending', 'approved', 'rejected'] as const;
export type CommunityStatus = (typeof communityStatuses)[number];

export const communities = sqliteTable(
  'communities',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    name: text('name').notNull(),
    description: text('description').notNull(),
    inviteUrl: text('invite_url').notNull().unique(),
    tags: text('tags', { mode: 'json' }).$type<string[]>().notNull().default(sql`'[]'`),
    status: text('status', { enum: communityStatuses }).notNull().default('pending'),
    rejectionReason: text('rejection_reason'),
    submittedBy: text('submitted_by')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    reviewedBy: text('reviewed_by').references(() => users.id, { onDelete: 'set null' }),
    reviewedAt: integer('reviewed_at', { mode: 'timestamp_ms' }),
    createdAt: integer('created_at', { mode: 'timestamp_ms' }).notNull().default(now),
    updatedAt: integer('updated_at', { mode: 'timestamp_ms' }).notNull().default(now),
  },
  (t) => [index('communities_status_idx').on(t.status), index('communities_submitter_idx').on(t.submittedBy)],
);

export const auditLog = sqliteTable(
  'audit_log',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    actorId: text('actor_id').notNull(),
    action: text('action').notNull(),
    target: text('target').notNull(),
    details: text('details'),
    createdAt: integer('created_at', { mode: 'timestamp_ms' }).notNull().default(now),
  },
  (t) => [index('audit_log_created_idx').on(t.createdAt)],
);

export type User = typeof users.$inferSelect;
export type Community = typeof communities.$inferSelect;
export type AuditEntry = typeof auditLog.$inferSelect;
