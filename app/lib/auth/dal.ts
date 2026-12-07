import 'server-only';
import { redirect } from 'next/navigation';
import { getCurrentUser, type CurrentUser } from './session';

export class AccessDeniedError extends Error {
  constructor(message = 'You do not have access to this.') {
    super(message);
    this.name = 'AccessDeniedError';
  }
}

/** Only allows relative paths on this site, so `next` can't send people elsewhere. */
export function safeNextPath(next: string | null | undefined, fallback = '/'): string {
  if (!next || !next.startsWith('/') || next.startsWith('//') || next.startsWith('/\\')) return fallback;
  return next;
}

/** For pages: sends signed-out visitors to the sign-in page. */
export async function requireUser(next: string): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(safeNextPath(next))}`);
  return user;
}

/** For pages: returns null when the visitor isn't a moderator, so the page can show "no access". */
export async function getModerator(next: string): Promise<CurrentUser | null> {
  const user = await requireUser(next);
  return user.isModerator ? user : null;
}

export async function getAdmin(next: string): Promise<CurrentUser | null> {
  const user = await requireUser(next);
  return user.isAdmin ? user : null;
}

/** For Server Actions: throw instead of redirecting, so a direct call without the right role fails. */
export async function assertUser(): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) throw new AccessDeniedError('Please sign in first.');
  return user;
}

export async function assertModerator(): Promise<CurrentUser> {
  const user = await assertUser();
  if (!user.isModerator) throw new AccessDeniedError();
  return user;
}

export async function assertAdmin(): Promise<CurrentUser> {
  const user = await assertUser();
  if (!user.isAdmin) throw new AccessDeniedError();
  return user;
}
