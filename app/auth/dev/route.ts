import { notFound } from 'next/navigation';
import { NextResponse, type NextRequest } from 'next/server';
import { authConfig } from '@/app/lib/auth/config';
import { safeNextPath } from '@/app/lib/auth/dal';
import { createSession, upsertSignedInUser } from '@/app/lib/auth/session';

// Development only: sign in as any Fluxer id without going through Fluxer.
// Enabled with DEV_LOGIN=1, and always off when NODE_ENV is production.
export async function GET(request: NextRequest) {
  if (!authConfig.devLogin) notFound();

  const params = request.nextUrl.searchParams;
  const id = params.get('id')?.trim();
  if (!id || !/^\d{1,25}$/.test(id)) {
    return NextResponse.json({ error: 'Pass ?id=<numeric Fluxer id>' }, { status: 400 });
  }

  const user = upsertSignedInUser({ id, username: params.get('username') || `dev-${id}`, avatar: null });
  await createSession(user.id);
  return NextResponse.redirect(new URL(safeNextPath(params.get('next')), request.url));
}
