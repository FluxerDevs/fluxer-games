# Fluxer Gaming site

The website and short links for Fluxer Gaming, an unofficial gaming community on Fluxer. Built with Next.js 16 (App Router) and Tailwind CSS 4.

## Run it

```bash
npm install
npm run dev
```

Then open http://localhost:3000. `npm run build` and `npm run lint` should pass before pushing.

## Pages

- `/` — home page (`app/(site)/page.tsx`)
- `/communities` — other gaming communities, listed from `communities.json`
- `/my-gaming` — placeholder, not built yet
- `/bg-gen` — internal tool for making background and preview images

Pages under `app/(site)/` share the floating nav (`app/components/SiteNav.tsx`).

## Short links (`redirects.json`)

On `fluxer.games`, `/` and each alias redirect to a Fluxer invite; every other path goes to `www.fluxer.games`. Link-preview bots (Discord, Fluxer, WhatsApp…) get a page with Open Graph tags instead (`app/embed-root`, `app/embed/[alias]`). The logic is in `proxy.ts`.

- `defaults` — the main invite, title, description and preview image.
- `redirects` — one entry per person: `result` is their invite, `aliases` are the extra paths that point to it. `"@default"` means "use the default value".
- Page paths (`communities`, `my-gaming`, …) can't be used as aliases; see `RESERVED_PATHS` in `app/lib/redirects.ts`.

## Other communities (`communities.json`)

A list of objects:

```json
[
  {
    "name": "Example Server",
    "description": "One sentence on what it's about.",
    "invite": "https://fluxer.gg/xxxxxxxx",
    "tags": ["FPS", "EU"]
  }
]
```

`tags` is optional.

## Branches

Work on `dev`, or on a `dev-<topic>` branch cut from `dev` and merged back into it. Don't push to `main` directly.
