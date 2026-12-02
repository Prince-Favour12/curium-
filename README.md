# Curium landing page and waitlist

Responsive landing page, installable PWA and early-access waitlist.

## Project structure

- `index.html`, `waitlist.html` — page markup
- `assets/css/`, `assets/js/`, `assets/icons/` — styles, interactions and icons
- `manifest.webmanifest`, `service-worker.js` — PWA metadata and offline caching
- `worker.js` — Cloudflare Worker API and SQLite-backed Durable Object
- `wrangler.jsonc`, `scripts/build.mjs` — Worker configuration and static asset build

## Run and deploy

Install dependencies with `npm install`, then run `npm run dev` for a local Cloudflare Worker. `npm run build` builds the static assets into `dist/`. Deploy with `npm run deploy` after configuring Wrangler and your Cloudflare account.

The waitlist requires the Worker and its Durable Object; a static host such as GitHub Pages can show the pages but cannot receive signups. A static server alone is not sufficient for the waitlist API. Offline caching works after a successful visit; registration requires a network connection.

## Waitlist data

The API validates and stores signups in a Durable Object. Configure the `WAITLIST_ADMIN_TOKEN` secret in the deployment environment to protect the JSON export at `/api/waitlist/export`; request it using an `Authorization: Bearer <token>` header. Never commit the token. The currently deployed instance has its own data and secret; a separately deployed Worker has a separate database and needs its own secret.

No confirmation or marketing emails are sent automatically. The workspace/phone interfaces remain illustrative previews. The app does not include a mailing platform, CAPTCHA, or rate limiting; consider adding anti-abuse controls and a privacy policy before promoting the waitlist.
