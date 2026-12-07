import { randomBytes } from 'node:crypto';
import { cookies } from 'next/headers';
import { NextResponse, type NextRequest } from 'next/server';
import { isFluxerLoginConfigured, OAUTH_STATE_COOKIE } from '@/app/lib/auth/config';
import { safeNextPath } from '@/app/lib/auth/dal';
import { buildAuthorizeUrl, createPkcePair } from '@/app/lib/auth/fluxer';

export async function GET(request: NextRequest) {
  if (!isFluxerLoginConfigured()) {
    return NextResponse.redirect(new URL('/login?error=not_configured', request.url));
  }

  const state = randomBytes(16).toString('base64url');
  const { verifier, challenge } = createPkcePair();
  const next = safeNextPath(request.nextUrl.searchParams.get('next'));

  const cookieStore = await cookies();
  cookieStore.set(OAUTH_STATE_COOKIE, JSON.stringify({ state, verifier, next }), {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/auth',
    maxAge: 10 * 60,
  });

  return NextResponse.redirect(buildAuthorizeUrl(state, challenge));
}
