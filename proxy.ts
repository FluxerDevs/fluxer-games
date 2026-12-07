import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { findRedirect, RESERVED_PATHS } from './app/lib/redirects';
import { INVITE_URL } from './app/lib/site';

const APEX_HOST = 'fluxer.games';
const WWW_HOST = 'www.fluxer.games';
const EMBED_ROOT_PATH = '/embed-root';

const PREVIEW_BOT_PATTERN =
  /(discordbot|whatsapp|twitterbot|slackbot|linkedinbot|facebookexternalhit|telegrambot|skypeuripreview|fluxerbot)/i;

export function proxy(request: NextRequest) {
  const hostHeader = request.headers.get('host') ?? '';
  const hostname = hostHeader.split(':')[0].toLowerCase();

  if (hostname !== APEX_HOST) {
    return NextResponse.next();
  }

  const { pathname, search } = request.nextUrl;
  const userAgent = request.headers.get('user-agent') ?? '';
  const isPreviewBot = PREVIEW_BOT_PATTERN.test(userAgent);

  if (pathname === '/') {
    if (isPreviewBot) {
      return NextResponse.rewrite(new URL(EMBED_ROOT_PATH, request.url));
    }

    return NextResponse.redirect(new URL(INVITE_URL), 308);
  }

  // Match only single-segment aliases: /cookie, /c, /whatever
  const rawAlias = pathname.replace(/^\/+|\/+$/g, '');
  if (rawAlias && !rawAlias.includes('/')) {
    let alias = rawAlias;

    try {
      alias = decodeURIComponent(rawAlias);
    } catch {
      alias = rawAlias;
    }

    const entry = RESERVED_PATHS.has(alias.toLowerCase()) ? null : findRedirect(alias);
    if (entry) {
      if (isPreviewBot) {
        return NextResponse.rewrite(new URL(`/embed/${encodeURIComponent(alias)}`, request.url));
      }

      return NextResponse.redirect(new URL(entry.result), 308);
    }
  }

  return NextResponse.redirect(`https://${WWW_HOST}${pathname}${search}`, 308);
}

export const config = {
  matcher: [
    '/((?!api|_next/static|_next/image|favicon.ico|robots.txt|sitemap.xml).*)',
  ],
};
