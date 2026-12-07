import 'server-only';
import { createHash, randomBytes } from 'node:crypto';
import { cache } from 'react';
import { cookies } from 'next/headers';
import { eq, lt } from 'drizzle-orm';
import { db, sessions, users, type User } from '@/app/lib/db';
import { authConfig, SESSION_COOKIE, SESSION_TTL_MS } from './config';

export type CurrentUser = User & { isAdmin: boolean; isModerator: boolean };

const hashToken = (token: string) => createHash('sha256').update(token).digest('hex');

export function withRoles(user: User): CurrentUser {
  const isAdmin = authConfig.adminIds.has(user.id);
  return { ...user, isAdmin, isModerator: isAdmin || user.role === 'moderator' };
}

/** Creates or refreshes the local account for a Fluxer user who just signed in. */
export function upsertSignedInUser(profile: { id: string; username: string; avatar: string | null }): User {
  const now = new Date();
  return db
    .insert(users)
    .values({ id: profile.id, username: profile.username, avatar: profile.avatar, lastLoginAt: now })
    .onConflictDoUpdate({
      target: users.id,
      set: { username: profile.username, avatar: profile.avatar, lastLoginAt: now },
    })
    .returning()
    .get();
}

export async function createSession(userId: string): Promise<void> {
  const token = randomBytes(32).toString('base64url');
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS);

  db.delete(sessions).where(lt(sessions.expiresAt, new Date())).run();
  db.insert(sessions).values({ id: hashToken(token), userId, expiresAt }).run();

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    expires: expiresAt,
  });
}

export async function deleteSession(): Promise<void> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (token) {
    db.delete(sessions).where(eq(sessions.id, hashToken(token))).run();
  }
  cookieStore.delete(SESSION_COOKIE);
}

/** The signed-in user with their current roles, or null. Read from the database on every request. */
export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (!token) return null;

  const row = db
    .select({ user: users, expiresAt: sessions.expiresAt })
    .from(sessions)
    .innerJoin(users, eq(sessions.userId, users.id))
    .where(eq(sessions.id, hashToken(token)))
    .get();

  if (!row || row.expiresAt.getTime() < Date.now()) return null;
  return withRoles(row.user);
});
