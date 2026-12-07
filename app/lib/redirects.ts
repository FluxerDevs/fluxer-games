import redirectsConfig from '@/redirects.json';

export type RedirectEntry = {
  user_id?: string;
  aliases?: string[];
  result: string;
  title?: string;
  description?: string;
  image?: string;
};

export type RedirectDefaults = {
  result?: string;
  title?: string;
  description?: string;
  image?: string;
};

type RedirectsConfig = {
  defaults?: RedirectDefaults;
  redirects?: Record<string, RedirectEntry>;
};

const config = redirectsConfig as RedirectsConfig;

export const redirectDefaults: RedirectDefaults = config.defaults ?? {};

/**
 * Paths that belong to real pages. They are never treated as short-link
 * aliases, even if someone adds an alias with the same name.
 */
export const RESERVED_PATHS = new Set([
  'communities',
  'my-gaming',
  'login',
  'auth',
  'account',
  'mod',
  'admin',
  'bg-gen',
  'embed',
  'embed-root',
]);

const aliasToEntry = new Map<string, RedirectEntry>();

for (const [key, entry] of Object.entries(config.redirects ?? {})) {
  if (!entry?.result) continue;

  for (const name of [key, ...(entry.aliases ?? [])]) {
    const normalized = name.toLowerCase();
    if (!RESERVED_PATHS.has(normalized)) {
      aliasToEntry.set(normalized, entry);
    }
  }
}

/** Finds the redirect whose key or one of whose aliases matches, ignoring case. */
export function findRedirect(alias: string): RedirectEntry | null {
  return aliasToEntry.get(alias.toLowerCase()) ?? null;
}

/** Resolves an entry field, where '@default' or an empty value means "use the default". */
export function resolveValue(value: string | undefined, defaultValue: string | undefined): string {
  if (value === '@default') return defaultValue ?? '';
  return value || defaultValue || '';
}
