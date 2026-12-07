import 'server-only';
import { createHash, randomBytes } from 'node:crypto';
import { authConfig } from './config';

// Mirrors the flow Fluxer's own admin panel uses (fluxer_admin/src/oauth2.rs):
// authorization code + PKCE, form-encoded token exchange, then GET /users/@me.

export type FluxerUser = {
  id: string;
  username: string;
  avatar: string | null;
};

export function createPkcePair() {
  const verifier = randomBytes(32).toString('base64url');
  const challenge = createHash('sha256').update(verifier).digest('base64url');
  return { verifier, challenge };
}

export function buildAuthorizeUrl(state: string, codeChallenge: string): string {
  const params = new URLSearchParams({
    client_id: authConfig.clientId,
    redirect_uri: authConfig.redirectUri,
    response_type: 'code',
    scope: 'identify',
    state,
    code_challenge: codeChallenge,
    code_challenge_method: 'S256',
  });
  return `${authConfig.appUrl}/oauth2/authorize?${params}`;
}

export async function exchangeCode(code: string, codeVerifier: string): Promise<string> {
  const response = await fetch(`${authConfig.apiUrl}/oauth2/token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'authorization_code',
      code,
      redirect_uri: authConfig.redirectUri,
      client_id: authConfig.clientId,
      client_secret: authConfig.clientSecret,
      code_verifier: codeVerifier,
    }),
    cache: 'no-store',
  });

  if (!response.ok) {
    throw new Error(`Fluxer token exchange failed with ${response.status}`);
  }

  const body = (await response.json()) as { access_token?: string };
  if (!body.access_token) {
    throw new Error('Fluxer token response had no access_token');
  }
  return body.access_token;
}

export async function fetchFluxerUser(accessToken: string): Promise<FluxerUser> {
  const response = await fetch(`${authConfig.apiUrl}/users/@me`, {
    headers: { Authorization: `Bearer ${accessToken}` },
    cache: 'no-store',
  });

  if (!response.ok) {
    throw new Error(`Fluxer /users/@me failed with ${response.status}`);
  }

  const body = (await response.json()) as Partial<FluxerUser>;
  if (typeof body.id !== 'string' || !body.id) {
    throw new Error('Fluxer user response had no id');
  }
  return { id: body.id, username: body.username ?? body.id, avatar: body.avatar ?? null };
}
