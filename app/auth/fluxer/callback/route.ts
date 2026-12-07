import { cookies } from 'next/headers';
import { NextResponse, type NextRequest } from 'next/server';
import { OAUTH_STATE_COOKIE } from '@/app/lib/auth/config';
import { safeNextPath } from '@/app/lib/auth/dal';
import { exchangeCode, fetchFluxerUser } from '@/app/lib/auth/fluxer';
import { createSession, upsertSignedInUser } from '@/app/lib/auth/session';

export async function GET(request: NextRequest) {
  const fail = (error: string) => NextResponse.redirect(new URL(`/login?error=${error}`, request.url));

  const cookieStore = await cookies();
  const saved = cookieStore.get(OAUTH_STATE_COOKIE)?.value;
  cookieStore.delete({ name: OAUTH_STATE_COOKIE, path: '/auth' });

  const params = request.nextUrl.searchParams;
  if (params.get('error')) return fail('cancelled');

  let expected: { state: string; verifier: string; next: string };
  try {
    expected = JSON.parse(saved ?? '');
  } catch {
    return fail('expired');
  }

  const code = params.get('code');
  if (!code || params.get('state') !== expected.state) return fail('expired');

  try {
    const accessToken = await exchangeCode(code, expected.verifier);
    const profile = await fetchFluxerUser(accessToken);
    const user = upsertSignedInUser(profile);
    await createSession(user.id);
  } catch (error) {
    console.error('Fluxer sign-in failed:', error);
    return fail('failed');
  }

  return NextResponse.redirect(new URL(safeNextPath(expected.next), request.url));
}
