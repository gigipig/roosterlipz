// The production build excludes the optional dictionary from the offline shell.
const VERSION = '209cfd473bcee630';
const PRECACHE = ["./","./assets/claude-CARYN8U3.js","./assets/index-B-vaaK9Z.js","./assets/index-C293dY4I.css","./assets/node.browser-DMoQnbXM.js","./assets/node.browser-DcAHS2ta.js","./icon-180.png","./icon-192.png","./icon-512.png","./icon.svg","./index.html","./licences/LICENSE.md","./licences/WNDB_License.txt","./manifest.webmanifest"];
const ROOT = new URL(self.registration.scope);
const PREFIX = `vocab:${ROOT.pathname}:`;
const CACHE = PREFIX + VERSION;

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(PRECACHE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(
    keys.filter(key => key.startsWith(PREFIX) && key !== CACHE).map(key => caches.delete(key))
  )).then(() => self.clients.claim()));
});

self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  // Chosen senses live in the word bank. Don't retain entire lookup files here.
  if (url.pathname.startsWith(ROOT.pathname + 'lookup/')) return;
  if (request.method !== 'GET' || url.origin !== ROOT.origin || !url.pathname.startsWith(ROOT.pathname)) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const response = await fetch(request);
      if (response.ok) {
        const copy = response.clone();
        event.waitUntil(cache.put(request, copy).catch(() => {}));
      }
      return response;
    } catch {
      const cached = await cache.match(request);
      if (cached) return cached;
      if (request.mode === 'navigate') {
        const page = await cache.match(new URL('index.html', ROOT).href);
        if (page) return page;
      }
      return Response.error();
    }
  })());
});
