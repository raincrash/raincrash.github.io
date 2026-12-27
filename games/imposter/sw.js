// Offline support for the Imposter game. Only covers /games/imposter/.
// Serves the saved copy straight away and refreshes it in the background,
// so an update shows up on the visit after it is fetched.
const CACHE = "imposter-v1";
const FILES = ["./", "overpass-latin.woff2", "manifest.webmanifest", "icon-192.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.startsWith("imposter-") && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || !url.href.startsWith(self.registration.scope)) return;
  const cache = caches.open(CACHE);
  const fresh = fetch(e.request).then(async r => {
    if (r.ok) await (await cache).put(url.origin + url.pathname, r.clone());
    return r;
  });
  e.waitUntil(fresh.catch(() => {}));
  e.respondWith(cache.then(c => c.match(e.request, { ignoreSearch: true })).then(hit => hit || fresh));
});
