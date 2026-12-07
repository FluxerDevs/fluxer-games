'use server';

import { eq } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { audit } from '@/app/lib/audit';
import { assertModerator } from '@/app/lib/auth/dal';
import { withRoles } from '@/app/lib/auth/session';
import {
  getCommunity,
  inviteTaken,
  isUniqueViolation,
  parseCommunityForm,
  readCommunityForm,
  type CommunityFormState,
} from '@/app/lib/communities';
import { communities, db, users } from '@/app/lib/db';

function refresh() {
  revalidatePath('/mod');
  revalidatePath('/communities');
  revalidatePath('/account/submissions');
}

function requireCommunity(id: number) {
  const community = getCommunity(id);
  if (!community) throw new Error('That submission no longer exists.');
  return community;
}

export async function approveCommunity(id: number): Promise<void> {
  const moderator = await assertModerator();
  const community = requireCommunity(id);

  db.update(communities)
    .set({ status: 'approved', rejectionReason: null, reviewedBy: moderator.id, reviewedAt: new Date() })
    .where(eq(communities.id, id))
    .run();
  audit(moderator.id, 'community.approve', `community:${id}`, community.name);
  refresh();
}

export type RejectState = { error?: string };

export async function rejectCommunity(id: number, _state: RejectState, formData: FormData): Promise<RejectState> {
  const moderator = await assertModerator();
  const community = requireCommunity(id);

  const reason = String(formData.get('reason') ?? '').trim();
  if (reason.length < 5) return { error: 'Tell the submitter why (at least 5 characters).' };
  if (reason.length > 500) return { error: 'Keep the reason under 500 characters.' };

  db.update(communities)
    .set({ status: 'rejected', rejectionReason: reason, reviewedBy: moderator.id, reviewedAt: new Date() })
    .where(eq(communities.id, id))
    .run();
  audit(moderator.id, 'community.reject', `community:${id}`, `${community.name}: ${reason}`);
  refresh();
  return {};
}

export async function deleteCommunity(id: number): Promise<void> {
  const moderator = await assertModerator();
  const community = requireCommunity(id);

  db.delete(communities).where(eq(communities.id, id)).run();
  audit(moderator.id, 'community.delete', `community:${id}`, community.name);
  refresh();
}

/** Moderator edits keep the current status: fixing a typo shouldn't unlist a community. */
export async function updateCommunityAsModerator(
  id: number,
  _state: CommunityFormState,
  formData: FormData,
): Promise<CommunityFormState> {
  const moderator = await assertModerator();
  const community = requireCommunity(id);
  const values = readCommunityForm(formData);

  const parsed = parseCommunityForm(values);
  if (!parsed.ok) return parsed.state;
  if (inviteTaken(parsed.data.inviteUrl, id)) {
    return { errors: { inviteUrl: 'Another submission already uses this invite.' }, values };
  }

  try {
    db.update(communities).set({ ...parsed.data, updatedAt: new Date() }).where(eq(communities.id, id)).run();
  } catch (error) {
    if (isUniqueViolation(error)) return { errors: { inviteUrl: 'Another submission already uses this invite.' }, values };
    throw error;
  }
  audit(moderator.id, 'community.moderator_edit', `community:${id}`, community.name);
  refresh();
  redirect(`/mod?status=${community.status}`);
}

export async function setUserBlocked(userId: string, blocked: boolean): Promise<void> {
  const moderator = await assertModerator();
  const target = db.select().from(users).where(eq(users.id, userId)).get();
  if (!target) throw new Error('That user no longer exists.');

  const targetRoles = withRoles(target);
  if (targetRoles.isModerator && !moderator.isAdmin) {
    throw new Error('Only admins can block moderators.');
  }
  if (targetRoles.isAdmin) throw new Error("Admins can't be blocked.");

  db.update(users).set({ blocked }).where(eq(users.id, userId)).run();
  audit(moderator.id, blocked ? 'user.block' : 'user.unblock', `user:${userId}`, target.username ?? undefined);
  refresh();
  revalidatePath('/admin');
}
