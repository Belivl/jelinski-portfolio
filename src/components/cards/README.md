# Personal card binder

Public view: `/about`. Owner editor: `/dev/cards` (also linked in the admin hub).
Names, games and HTTPS image URLs are the only text fields. The editor supports Collection/Wishlist and an optional holographic finish. Paste images hosted on ImageKit or another HTTPS image host. There are no required condition, grading or set fields.

The initial 15 Pokémon cards are display samples, not assertions about the owner's real collection. Replace or remove them in the editor. Cyberpunk TCG and any other game can be entered freely. Saved empty binders stay empty. The current binder limit is 500 cards.

## Backend setup

Deploy the `cardBinders` schema and `cards` functions to the same Convex deployment used by the frontend. Card writes use the normal admin session: log in at `/login` (password = the server-only `ADMIN_PASSWORD` Convex env var). Every write passes the session token, which `requireAdmin` in `convex/auth.ts` validates server-side.

## Third-party effect

`holo.css` adapts `public/css/cards/regular-holo.css` from https://github.com/simeydotme/pokemon-cards-css at commit acb1197633e749a1fba4412231db2f6581586d00 by Simon Goellner. Changes: selectors scoped to `.binder-card`; React pointer tracking and base geometry provided separately. Original GPL-3.0 license is retained at `public/licenses/pokemon-cards-css.txt`. Source and license should accompany redistribution according to that license. Sample artwork is served by images.pokemontcg.io; Pokémon artwork belongs to its respective owners.
