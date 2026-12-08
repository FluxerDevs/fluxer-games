import 'server-only';
import { and, count, desc, eq, ne } from 'drizzle-orm';
import { z } from 'zod';
import { communities, db, users, type CommunityStatus } from '@/app/lib/db';

export const MAX_PENDING_PER_USER = 3;

export type CommunityField = 'name' | 'description' | 'inviteUrl' | 'tags';

export type CommunityFormValues = Record<CommunityField, string>;

export type CommunityFormState = {
  errors?: Partial<Record<CommunityField | 'form', string>>;
  values?: CommunityFormValues;
};

const INVITE_PATTERNS = [
  /^(?:https?:\/\/)?(?:www\.)?fluxer\.gg\/([A-Za-z0-9-]{2,32})\/?$/,
  /^(?:https?:\/\/)?(?:web\.|www\.)?fluxer\.app\/invite\/([A-Za-z0-9-]{2,32})\/?$/,
];

/** Turns any accepted Fluxer invite form into https://fluxer.gg/<code>, or returns null. */
export function normalizeInvite(input: string): string | null {
  const value = input.trim();
  for (const pattern of INVITE_PATTERNS) {
    const match = value.match(pattern);
    if (match) return `https://fluxer.gg/${match[1]}`;
  }
  return null;
}

const communitySchema = z.object({
  name: z.string().trim().min(2, 'Give the community a name.').max(60, 'Keep the name under 60 characters.'),
  description: z
    .string()
    .trim()
    .min(20, 'Write at least a sentence (20 characters or more).')
    .max(280, 'Keep the description under 280 characters.'),
  inviteUrl: z
    .string()
    .trim()
    .transform((value, ctx) => {
      const invite = normalizeInvite(value);
      if (!invite) {
        ctx.addIssue({ code: 'custom', message: 'Use a Fluxer invite link, like https://fluxer.gg/AbCd1234.' });
        return z.NEVER;
      }
      return invite;
    }),
  tags: z
    .string()
    .transform((value) => {
      // Keep the first spelling of each tag, ignoring case: "Co-op, co-op" → ["Co-op"].
      const tags = new Map<string, string>();
      for (const raw of value.split(',')) {
        const tag = raw.trim().replace(/\s+/g, ' ');
        if (tag && !tags.has(tag.toLowerCase())) tags.set(tag.toLowerCase(), tag);
      }
      return [...tags.values()];
    })
    .pipe(
      z
        .array(z.string().max(20, 'Keep each tag under 20 characters.'))
        .max(5, 'Use 5 tags at most.'),
    ),
});

export type CommunityInput = z.output<typeof communitySchema>;

export function readCommunityForm(formData: FormData): CommunityFormValues {
  const get = (key: string) => String(formData.get(key) ?? '');
  return { name: get('name'), description: get('description'), inviteUrl: get('inviteUrl'), tags: get('tags') };
}

export function parseCommunityForm(
  values: CommunityFormValues,
): { ok: true; data: CommunityInput } | { ok: false; state: CommunityFormState } {
  const result = communitySchema.safeParse(values);
  if (result.success) return { ok: true, data: result.data };

  const errors: CommunityFormState['errors'] = {};
  for (const issue of result.error.issues) {
    const field = issue.path[0] as CommunityField;
    errors[field] ??= issue.message;
  }
  return { ok: false, state: { errors, values } };
}

export function inviteTaken(inviteUrl: string, exceptId?: number): boolean {
  const where = exceptId
    ? and(eq(communities.inviteUrl, inviteUrl), ne(communities.id, exceptId))
    : eq(communities.inviteUrl, inviteUrl);
  return Boolean(db.select({ id: communities.id }).from(communities).where(where).get());
}

export function countPending(userId: string): number {
  return (
    db
      .select({ n: count() })
      .from(communities)
      .where(and(eq(communities.submittedBy, userId), eq(communities.status, 'pending')))
      .get()?.n ?? 0
  );
}

export function isUniqueViolation(error: unknown): boolean {
  return error instanceof Error && 'code' in error && String(error.code).startsWith('SQLITE_CONSTRAINT_UNIQUE');
}

export const listApproved = () =>
  db.select().from(communities).where(eq(communities.status, 'approved')).orderBy(communities.name).all();

export const listBySubmitter = (userId: string) =>
  db.select().from(communities).where(eq(communities.submittedBy, userId)).orderBy(desc(communities.updatedAt)).all();

export const getCommunity = (id: number) => db.select().from(communities).where(eq(communities.id, id)).get();

export const listForModeration = (status: CommunityStatus) =>
  db
    .select({ community: communities, submitter: users })
    .from(communities)
    .innerJoin(users, eq(communities.submittedBy, users.id))
    .where(eq(communities.status, status))
    .orderBy(status === 'pending' ? communities.updatedAt : desc(communities.updatedAt))
    .all();

export function countByStatus(): Record<CommunityStatus, number> {
  const rows = db.select({ status: communities.status, n: count() }).from(communities).groupBy(communities.status).all();
  const counts = { pending: 0, approved: 0, rejected: 0 };
  for (const row of rows) counts[row.status] = row.n;
  return counts;
}

export function toFormValues(community: { name: string; description: string; inviteUrl: string; tags: string[] }) {
  return {
    name: community.name,
    description: community.description,
    inviteUrl: community.inviteUrl,
    tags: community.tags.join(', '),
  };
}

/** Parses a route id like "12"; returns null for anything else. */
export function parseId(value: string): number | null {
  return /^\d{1,10}$/.test(value) ? Number(value) : null;
}
