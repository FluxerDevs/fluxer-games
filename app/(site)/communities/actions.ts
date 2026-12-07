'use server';

import { and, eq } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { audit } from '@/app/lib/audit';
import { getCurrentUser } from '@/app/lib/auth/session';
import { AccessDeniedError, assertUser } from '@/app/lib/auth/dal';
import {
  countPending,
  getCommunity,
  inviteTaken,
  isUniqueViolation,
  MAX_PENDING_PER_USER,
  parseCommunityForm,
  readCommunityForm,
  type CommunityFormState,
} from '@/app/lib/communities';
import { communities, db } from '@/app/lib/db';

const TAKEN = 'This invite is already listed or waiting for review.';

export async function submitCommunity(_state: CommunityFormState, formData: FormData): Promise<CommunityFormState> {
  const values = readCommunityForm(formData);
  const user = await getCurrentUser();
  if (!user) return { errors: { form: 'Your session ended. Please sign in again.' }, values };
  if (user.blocked) return { errors: { form: "Your account can't submit communities." }, values };

  if (countPending(user.id) >= MAX_PENDING_PER_USER) {
    return {
      errors: { form: `You already have ${MAX_PENDING_PER_USER} submissions waiting for review. Wait for those first.` },
      values,
    };
  }

  const parsed = parseCommunityForm(values);
  if (!parsed.ok) return parsed.state;
  if (inviteTaken(parsed.data.inviteUrl)) return { errors: { inviteUrl: TAKEN }, values };

  try {
    const created = db
      .insert(communities)
      .values({ ...parsed.data, submittedBy: user.id })
      .returning({ id: communities.id })
      .get();
    audit(user.id, 'community.submit', `community:${created.id}`, parsed.data.name);
  } catch (error) {
    if (isUniqueViolation(error)) return { errors: { inviteUrl: TAKEN }, values };
    throw error;
  }

  revalidatePath('/mod');
  redirect('/account/submissions?submitted=1');
}

async function ownCommunity(id: number) {
  const user = await assertUser();
  const community = getCommunity(id);
  if (!community || community.submittedBy !== user.id) throw new AccessDeniedError();
  return { user, community };
}

export async function updateOwnCommunity(
  id: number,
  _state: CommunityFormState,
  formData: FormData,
): Promise<CommunityFormState> {
  const values = readCommunityForm(formData);
  const { user } = await ownCommunity(id);
  if (user.blocked) return { errors: { form: "Your account can't edit submissions." }, values };

  const parsed = parseCommunityForm(values);
  if (!parsed.ok) return parsed.state;
  if (inviteTaken(parsed.data.inviteUrl, id)) return { errors: { inviteUrl: TAKEN }, values };

  try {
    // Any edit goes back to review, so an approved listing can't be changed without a moderator seeing it.
    db.update(communities)
      .set({ ...parsed.data, status: 'pending', rejectionReason: null, reviewedBy: null, reviewedAt: null, updatedAt: new Date() })
      .where(and(eq(communities.id, id), eq(communities.submittedBy, user.id)))
      .run();
  } catch (error) {
    if (isUniqueViolation(error)) return { errors: { inviteUrl: TAKEN }, values };
    throw error;
  }
  audit(user.id, 'community.edit', `community:${id}`, parsed.data.name);

  revalidatePath('/communities');
  revalidatePath('/mod');
  redirect('/account/submissions?updated=1');
}

export async function withdrawCommunity(id: number): Promise<void> {
  const { user, community } = await ownCommunity(id);
  db.delete(communities).where(and(eq(communities.id, id), eq(communities.submittedBy, user.id))).run();
  audit(user.id, 'community.withdraw', `community:${id}`, community.name);

  revalidatePath('/communities');
  revalidatePath('/mod');
  revalidatePath('/account/submissions');
}
