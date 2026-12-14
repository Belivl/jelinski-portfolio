# CLAUDE.md

A photography portfolio site: a React 19 + Vite 7 SPA with a Convex backend, deployed on Vercel with an SPA rewrite in `vercel.json`. The site is bilingual (EN/PL).

## Commands

```bash
npm run dev        # Vite dev server (also mounts the dev-only /api/save-* middleware)
npm run build      # tsc -b && vite build  → dist/
npm run lint       # eslint .
npm test           # vitest run (Convex function tests via convex-test)
npx vitest run convex/cards.test.ts   # single test file
npx convex dev     # run Convex dev deployment / regenerate convex/_generated
npx convex deploy  # deploy schema + functions to prod
```

`npm run build` runs a full typecheck, so it's the check to run after changes.

## Stack

- **UI:** React 19, react-router-dom 7, Tailwind v4 (configured in CSS via `@tailwindcss/vite`, no tailwind.config), shadcn/ui ("new-york" style; `components.json` also lists the `@react-bits` and `@canvas-ui` registries), Radix, lucide icons.
- **Motion/3D:** `motion` (framer-motion; import from `motion/react`), GSAP, three + @react-three/fiber/drei, ogl, @paper-design/shaders-react.
- **Data:** Convex (`convex` 1.x), Contentful (blog posts), Google Sheets (testimonials, playlists, obsession, photographer images; see `src/config/site.ts` and `src/lib/googleSheets.ts`), ImageKit (image delivery).
- **Other:** react-helmet-async (SEO), sonner (toasts), maplibre-gl (blog map), Cal.com embed, EmailJS, FingerprintJS (visitor IDs), MDX through `@mdx-js/rollup`.
- Path alias: `@/*` → `src/*`.

## Layout

```
src/
  main.tsx          Provider stack: Helmet → Theme → Language → ConvexClientProvider → App
  App.tsx           All routes; every page is React.lazy-loaded
  pages/            Route components (named exports, e.g. `export function Home`)
  components/
    layout/         Navbar, Footer, BroadcastBanner, ScrollToTop (also scrolls to #hash targets)
    sections/       Page sections (Hero, Testimonials, FeaturedGallery, …)
    gallery/        Gallery grid, lightboxes, filter bars, "mechanical"/retro controls
    galleries/      Art / Design / 3D gallery variants
    photo-manager/  Sub-components for the /dev/photo-manager studio
    cards/          Card binder (Pokémon-style holo cards); see cards/README.md
    ui/             shadcn primitives (lowercase files) + custom effects (PascalCase)
  content/projects/ One TSX file per project post
  data/             Static data: photos.ts (~5k lines, fallback photo list), home.ts, pricing.ts, faq.ts, tags.ts, …
  lib/              translations.ts (EN/PL strings), LanguageContext, ThemeContext, contentful.ts, analytics.ts (Umami `track()`),
                    googleSheets.ts, mechanicalAudio.ts, visitor.ts, save-photos-middleware.ts, utils.ts (cn)
  hooks/            usePhotos (Convex + static fallback), useSiteSettings, useFoldTimeline
  context/          AuthContext (admin)
convex/             schema.ts + functions (photos, comments, stats, siteSettings, cards, admin) + tests
scripts/            One-off Node scripts (Contentful inspection, Convex import prep, image download)
_backup/            Git-ignored copies of unused or commented-out code (see _backup/README.md); not compiled or linted
```

## Key patterns

- **Routing:** register every new page in `src/App.tsx` with the `lazy(() => import(...).then(m => ({ default: m.Name })))` pattern. Routes under `/dev/*` are internal tools. They're wrapped in `<ProtectedRoute>` and render without Navbar or Footer.
- **i18n:** all user-facing strings belong in `src/lib/translations.ts` under both `en` and `pl`, because `t` is typed as `typeof translations.en`. Read them with `useLanguage()` from `@/lib/LanguageContext`. Photos can carry `titleKey`/`placeKey` that point into translations.
- **Photos:** `useAllPhotos()` reads `api.photos.getAllPhotos` from Convex and falls back to the static `src/data/photos.ts` when the query is empty or still loading. Convex photos map `_id` → `id`.
- **Model credits:** people (models, MUA, …) live once in the Convex `models` table (`convex/models.ts`, shared validators and link normalization in `convex/modelCredits.ts`). Photos reference them through `credits: [{ modelId, role? }]`, which you assign in the photo manager's People card (solo and bulk). Edit names, links and visibility (`link` / `name` / `hidden`) at `/dev/models`. The story page (`StoryCredits`) shows everyone credited on the story's photos. `models.listPublic` never sends hidden models, and sends name-only models without their links.
- **Site settings:** a singleton `siteSettings` row (`key: "global"`) holds feature flags, banner, vacation mode, section visibility, pricing overrides, calculator config and binder layout. Read it with `useSiteSettings()`. Edit it at `/dev/site-settings`.
- **Social features:** likes, views and comments are keyed by a string `photoId` plus a FingerprintJS `visitorId`. Writes are throttled per visitor through `checkRateLimit` in `convex/helpers.ts`. New comments start with `isApproved: false` and are moderated at `/dev/db-tools` (`comments.listPending` / `approve` / `remove`, admin-only).
- **Dev-only file writes:** `src/lib/save-photos-middleware.ts` is a Vite plugin. It exposes `POST /api/save-photos` and `/api/save-home-images`, which rewrite `src/data/photos.ts` / `src/data/home.ts` on disk. These endpoints exist only under `npm run dev`.
- **Theming:** CSS variables live in `src/index.css`, including a Japanese palette (`--sakura`, `--torii`, `--sumi`, `--washi`, …). Dark mode uses the `.dark` class through `ThemeContext`.
- **Analytics:** Umami, loaded once in `index.html` (page views). Custom events go through `track()` in `src/lib/analytics.ts`, or `trackEvent` on `KeyCapButton`. Keep the event list in that file's header in sync. Don't use `data-umami-event` on links: it turns router links into full reloads.
- **Images:** `SmartImage` renders ImageKit `<Image>` (responsive srcset, LQIP) in production and maps ImageKit URLs to local `public/photos/...` copies in dev. The local `.env` sets `NODE_ENV=development`, so a plain local `vite build`/`preview` also uses the local copies; build with `NODE_ENV=production` to see real ImageKit URLs. Use `priority` only for the LCP image.
- **Hero performance:** slides use `quality: 80` (2200px desktop / 900px mobile). Only slide 1 gets `priority` (eager + `fetchpriority="high"`). Slide n+1 is prefetched by an invisible `SmartImage` with the same props, mounted after `window` `load` so it never competes with the LCP image.
- **Unused code:** move it to `_backup/` at the same path instead of deleting it, and note it in `_backup/README.md`. Commented-out blocks go to `_backup/commented-out-snippets.md`.

## Admin auth (read before touching admin/backend code)

- The admin password is the **server-only Convex env var `ADMIN_PASSWORD`**, set with `npx convex env set ADMIN_PASSWORD ...`. Never add a `VITE_*` secret, because every `VITE_*` value is bundled into the public JS.
- `convex/auth.ts`: the `login` action compares the password using constant-time SHA-256 digests and applies a global 2 s throttle. It then issues a random 32-byte token. Only the token's SHA-256 hash is stored in `adminSessions`, and sessions expire after 30 days. `validateSession` and `logout` handle the rest of the lifecycle.
- **Every admin mutation takes `token: v.string()` and calls `await requireAdmin(ctx, token)` first.** This covers photos (add/update/delete/import/dedupe), `siteSettings.update*`, `cards.*` and all of `admin.ts`. Do the same in any new write function. Public visitor writes (comments, likes, views) are rate-limited instead of authenticated.
- Frontend: `useAuth()` from `@/context/AuthContext` returns `{ token, isAdmin, isChecking, login, logout }`. The client stores only the token, in localStorage, or in sessionStorage when "stay signed in" is off. Admin pages pass `token` to mutations. `useSiteSettings().updateSettings` and the PhotoManager mutation wrappers inject it automatically. `ProtectedRoute` is only a UI gate; the server enforces access.
- Tests log in through the real flow with `vi.stubEnv("ADMIN_PASSWORD", ...)` plus `t.action(api.auth.login, ...)`. See `adminToken()` in `convex/*.test.ts`.

## Environment

Client (`.env`, see `.env.example`): `VITE_CONVEX_URL`, `VITE_IMAGEKIT_PUBLIC_KEY`, `VITE_IMAGEKIT_URL_ENDPOINT`, `VITE_CONTENTFUL_SPACE_ID`, `VITE_CONTENTFUL_ACCESS_TOKEN`. Server (Convex dashboard / `npx convex env set`): `ADMIN_PASSWORD`.

## Conventions

- TypeScript, function components, named exports for pages and components.
- Use `cn()` from `@/lib/utils` for class merging.
- `convex/_generated/` is generated by `npx convex dev`. Don't hand-edit it.
- After changing `convex/schema.ts`, keep the matching validators in sync: mutation `args` in `photos.ts` / `siteSettings.ts`, and `src/data/photos.ts`'s `Photo` type plus the template in `save-photos-middleware.ts`.
