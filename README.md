# Future Self

A free, private, mobile-first personal growth PWA: goals, future-self reflection, visualization, affirmations, habits, routines, journaling, vision board and guided night audio.

> A personal-development tool, not medical, financial, or mental-health treatment. No guaranteed outcomes.

- **Local-first:** works offline with no account. Data lives in your browser (IndexedDB).
- **Optional sync:** Supabase auth + Postgres with row-level security.
- **No AI service:** personalization and the Advisor run on deterministic, tested templates.
- **Stack:** React 19 · TypeScript · Vite · Tailwind CSS v4 · vite-plugin-pwa · Vitest.

## Develop
```bash
npm install
npm run dev        # http://localhost:5173
npm test           # unit tests
npm run typecheck
npm run build      # typecheck + production build to dist/
```

## Enable cloud sync (optional)
1. Create a free Supabase project (check current free-tier limits; inactive free projects may pause).
2. In the SQL editor, run `supabase/migrations/0001_init.sql`.
3. Copy `.env.example` → `.env.local` and set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` (the anon key is public by design; RLS protects data). Never commit `.env*`.
4. Users can then sign up/in from **Settings → Account & sync**.

## Deploy
Live: https://luvish6.github.io/future-self/ — GitHub Pages, built and deployed by `.github/workflows/pages.yml` on every push to main (`BASE_PATH=/future-self/`).

The old Cloudflare address (future-self.luvish612.workers.dev) only redirects there (`worker/redirect.js`, deployed by Cloudflare’s Git integration via `wrangler.jsonc`).

For sync, add `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY` as repository variables and pass them to the build step.

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) and [docs/PROJECT_STATE.md](docs/PROJECT_STATE.md).
## Identity practice

Open a goal world to create an editable Blueprint, turn suggested practices into habits, compare routine gaps, build WOOP plans, and log belief experiments or weekly reviews. The Evolution view uses recorded habit logs and self-reports. Visualization Studio scripts can be opened in Night Audio.

Data stays in the app’s existing storage. Projects using optional Supabase sync must apply `supabase/migrations/0003_identity_profiles.sql` after the existing migrations to sync identity tools. The app uses local templates for suggestions and does not need an AI service.
