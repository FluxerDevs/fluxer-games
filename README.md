# Fluxer Gaming site

The website and short links for Fluxer Gaming, an unofficial gaming community on Fluxer. Built with Next.js 16 (App Router), Tailwind CSS 4, SQLite (better-sqlite3 + Drizzle) and Sign in with Fluxer.

## Run it locally

```bash
npm install
cp .env.example .env
```

For local testing without Fluxer credentials, set `DEV_LOGIN=1` and put an ID of your choice in `ADMIN_FLUXER_IDS` (e.g. `1`). The sign-in page then has a form to sign in as any ID.

```bash
npm run dev
```

Then open http://localhost:3000. `npm run lint` and `npm run build` should pass before pushing.

## Deploying (own server)

1. Register an OAuth2 application in Fluxer's developer settings. Add `https://www.fluxer.games/auth/fluxer/callback` as a redirect URI.
2. Create `.env` from `.env.example`: client ID and secret, `ADMIN_FLUXER_IDS`, and a `DATABASE_PATH` on persistent storage. Leave `DEV_LOGIN` empty.
3. Build and start (Node 22+; `better-sqlite3` compiles a native module, so the server needs build tools if no prebuilt binary matches):

   ```bash
   npm ci
   npm run build
   npm start
   ```

The server applies database migrations when it starts (`instrumentation-node.ts`). `npm run db:migrate` does the same by hand.

**Backups:** the whole database is the one SQLite file at `DATABASE_PATH`. Copy it safely while the site runs with `sqlite3 data/fluxer-games.db ".backup backup.db"`.

## Pages

| Path | Who | What |
|---|---|---|
| `/` | everyone | Home page |
| `/communities` | everyone | Approved communities |
| `/communities/submit` | signed in | Submit a community for review |
| `/account/submissions` | signed in | Your submissions: status, rejection reason, edit, withdraw |
| `/mod` | moderators, admins | Review submissions: approve, reject with a reason, edit, delete, block submitters |
| `/admin` | admins | Add and remove moderators, unblock users, audit log |
| `/my-gaming` | everyone | Placeholder, not built yet |
| `/login` | everyone | Sign in with Fluxer |
| `/bg-gen` | internal | Tool for making background and preview images |

## Roles

- **Admins** are the Fluxer user IDs in `ADMIN_FLUXER_IDS`. They can do everything moderators can, and manage moderators. Change admins by editing the env var and restarting.
- **Moderators** are added and removed in `/admin` by Fluxer user ID, even before that person has signed in.
- **Signed-in users** can submit up to 3 communities waiting for review at a time. Editing a submission sends it back to review (an approved listing is hidden until it's approved again).
- **Blocked users** can sign in but can't submit or edit. Moderators can block regular users; only admins can block moderators.

Roles are checked on the server on every request, so removing a moderator takes effect immediately. Every moderation and admin action is written to the audit log.

## Database changes

Edit `app/lib/db/schema.ts`, then run `npm run db:generate` to create a migration in `drizzle/`. Commit the migration with the schema change.

## Short links (`redirects.json`)

On `fluxer.games`, `/` and each alias redirect to a Fluxer invite; every other path goes to `www.fluxer.games`. Link-preview bots (Discord, Fluxer, WhatsApp…) get a page with Open Graph tags instead (`app/embed-root`, `app/embed/[alias]`). The logic is in `proxy.ts`.

- `defaults`: the main invite, title, description and preview image.
- `redirects`: one entry per person. `result` is their invite, `aliases` are the extra paths that point to it. `"@default"` means "use the default value".
- Page paths (`communities`, `admin`, `login`…) can't be used as aliases; see `RESERVED_PATHS` in `app/lib/redirects.ts`.

## Branches

Work on `dev`, or on a `dev-<topic>` branch cut from `dev` and merged back into it. Don't push to `main` directly.
