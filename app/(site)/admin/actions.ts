'use server';

import { eq } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';
import { audit } from '@/app/lib/audit';
import { assertAdmin } from '@/app/lib/auth/dal';
import { authConfig } from '@/app/lib/auth/config';
import { db, users } from '@/app/lib/db';

export type AddModeratorState = { error?: string; success?: string };

export async function addModerator(_state: AddModeratorState, formData: FormData): Promise<AddModeratorState> {
  const admin = await assertAdmin();
  const id = String(formData.get('userId') ?? '').trim();

  if (!/^\d{5,25}$/.test(id)) {
    return { error: 'Enter a Fluxer user ID: only digits, like 1481534099783626844.' };
  }
  if (authConfig.adminIds.has(id)) return { error: 'That person is an admin, which already includes moderation.' };

  const existing = db.select().from(users).where(eq(users.id, id)).get();
  if (existing?.role === 'moderator') return { error: 'That person is already a moderator.' };

  // People who have never signed in get an account now; their name fills in on first sign-in.
  db.insert(users)
    .values({ id, role: 'moderator' })
    .onConflictDoUpdate({ target: users.id, set: { role: 'moderator', blocked: false } })
    .run();
  audit(admin.id, 'moderator.add', `user:${id}`, existing?.username ?? undefined);
  revalidatePath('/admin');

  const name = existing?.username ?? id;
  return {
    success: existing?.username
      ? `${name} is now a moderator.`
      : `${id} is now a moderator. Their name will show after they sign in for the first time.`,
  };
}

export async function removeModerator(userId: string): Promise<void> {
  const admin = await assertAdmin();
  const target = db.select().from(users).where(eq(users.id, userId)).get();
  if (!target) return;

  db.update(users).set({ role: 'user' }).where(eq(users.id, userId)).run();
  audit(admin.id, 'moderator.remove', `user:${userId}`, target.username ?? undefined);
  revalidatePath('/admin');
}
