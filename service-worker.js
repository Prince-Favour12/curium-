const CACHE = 'curium-pwa-v2';
const ROOT = new URL('./', self.location.href);
const FILES = [
  './', './index.html', './assets/css/styles.css', './assets/js/main.js', './manifest.webmanifest',
  './waitlist.html', './assets/css/waitlist.css', './assets/js/waitlist.js', './assets/icons/mascot.svg', './assets/icons/app-icon.svg', './assets/icons/app-icon-192.svg', './assets/icons/app-icon-512.svg',
  ...['arrow','back','bell','calendar','chat','check','clock','document','download','home','library','people','plus','practice','progress','search','settings','wifi'].map(name => `./assets/icons/${name}.svg`)
];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(FILES.map(path => new URL(path, ROOT).href))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith('curium-pwa-') && key !== CACHE).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;
  if (request.mode === 'navigate') {
    event.respondWith(fetch(request).then(response => {
      if (response.ok) { const copy = response.clone(); caches.open(CACHE).then(cache => cache.put(request, copy)); }
      return response;
    }).catch(async () => (await caches.match(request)) || (new URL(request.url).pathname.endsWith('/waitlist.html') ? await caches.match(new URL('./waitlist.html', ROOT).href) : await caches.match(new URL('./', ROOT).href))));
    return;
  }
  event.respondWith(caches.match(request).then(cached => cached || fetch(request)));
});
