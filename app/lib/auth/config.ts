import 'server-only';

function list(value: string | undefined): string[] {
  return (value ?? '')
    .split(/[\s,]+/)
    .map((id) => id.trim())
    .filter(Boolean);
}

export const authConfig = {
  clientId: process.env.FLUXER_CLIENT_ID ?? '',
  clientSecret: process.env.FLUXER_CLIENT_SECRET ?? '',
  redirectUri: process.env.FLUXER_REDIRECT_URI ?? 'http://localhost:3000/auth/fluxer/callback',
  appUrl: (process.env.FLUXER_APP_URL || 'https://web.fluxer.app').replace(/\/+$/, ''),
  apiUrl: (process.env.FLUXER_API_URL || 'https://api.fluxer.app/v1').replace(/\/+$/, ''),
  adminIds: new Set(list(process.env.ADMIN_FLUXER_IDS)),
  /** Sign in as any id without Fluxer. Never available in production builds. */
  devLogin: process.env.NODE_ENV !== 'production' && process.env.DEV_LOGIN === '1',
};

export const isFluxerLoginConfigured = () => Boolean(authConfig.clientId && authConfig.clientSecret);

export const SESSION_COOKIE = 'fg_session';
export const OAUTH_STATE_COOKIE = 'fg_oauth_state';
export const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000;
