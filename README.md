# Curium landing page

Responsive, dependency-free landing page and interactive study preview, installable as a progressive web app.

## Run locally

Serve the repository root with a static server, for example `python3 -m http.server 8000`, then open `http://localhost:8000`. Service workers require HTTPS or localhost; opening the file directly will not enable offline support.

## Install and offline

Use the browser's Install option, or Safari's Share → Add to Home Screen. Browser support varies. After the first successful visit, the service worker caches the landing page and its local assets for offline use. The workspace and phone interfaces are illustrative previews using sample content; this repository does not include a backend or actual planner or focus tools.

## Structure

- `index.html` — page content and accessible markup
- `assets/css/styles.css` — responsive layout and animations
- `assets/js/main.js` — practice question, animated tour, and PWA registration
- `assets/icons/` — SVG icons, including app icons
- `manifest.webmanifest` — installation metadata
- `service-worker.js` — versioned offline cache

When updating cached assets, change the service worker cache version so returning users receive the new files.
