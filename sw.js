'use strict';
// Only public static resources within this application's registered scope are cached.
const ROOT = new URL(self.registration.scope);
const PREFIX = "ckmyapps-pwa-classic-arcade-pinball-" + encodeURIComponent(ROOT.pathname) + '-';
const CACHE = PREFIX + '20261230-2';
const HOME = new URL('./', ROOT).href;
const INDEX = new URL('./index.html', ROOT).href;
const FILES = [
  "manifest.webmanifest",
  "assets/icon-192.png",
  "assets/icon-512.png",
  "style.css?v=0.1.4",
  "engine.js?v=0.1.3",
  "stats.js?v=0.1.4",
  "app.js?v=0.1.4",
  "assets/ckmyapps-logo.png"
].map(path => new URL(path, ROOT).href);
const STATIC = new Set(FILES);
const PRECACHE = [HOME, INDEX, ...FILES];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(PRECACHE.map(url => new Request(url, {cache: 'reload'})))));
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const name of await caches.keys()) {
      if ((name.startsWith(PREFIX) || name === "ck-pinball-0.1.2") && name !== CACHE) await caches.delete(name);
    }
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || request.headers.has('authorization') || request.headers.has('range')) return;
  const url = new URL(request.url);
  if (url.origin !== ROOT.origin || !url.pathname.startsWith(ROOT.pathname)) return;
  const isPage = request.mode === 'navigate' && (url.pathname === ROOT.pathname || url.pathname === new URL(INDEX).pathname);
  if (!isPage && !STATIC.has(url.href)) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const key = isPage ? (url.pathname === ROOT.pathname ? HOME : INDEX) : url.href;
    try {
      const fresh = await fetch(request);
      if (fresh.ok && fresh.status === 200 && !fresh.redirected && (!isPage || !url.search)) {
        try { await cache.put(key, fresh.clone()); } catch (_) {}
      }
      return fresh;
    } catch (_) {
      const saved = await cache.match(key);
      return saved || (isPage ? new Response('This app is not saved for offline use yet. Connect to the internet and try again.', {status:503, headers:{'Content-Type':'text/plain; charset=utf-8'}}) : Response.error());
    }
  })());
});
