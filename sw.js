// Front page v171. The newest page always comes from the internet; without internet the kept one opens.
// The sw.js of the old one-page Glowcade (up to 157) listed a wrong fingerprint for its own page, so it never took over
// and phones that had played before kept opening the old games. This one replaces it and opens those pages again.
const C = 'glow-front-171', KEEP = ['./', 'css/holder.css?v=171', 'js/way.js?v=171', 'js/controller.js?v=171', 'js/holder.js?v=171', 'manifest.webmanifest', 'fonts/unbounded.woff2', 'fonts/figtree.woff2',
  'boot/up.webp', 'boot/wide.webp', 'icon.svg', 'icon.png', 'icon-192.png', 'icon-512.png', 'img/princess.webp', 'img/racing.webp', 'img/life.webp', 'img/mile307.webp', 'img/rom.webp'];
const mine = k => /^glow-front-/.test(k), before = k => /^glowcade-[0-9a-f]{10}$/.test(k);   // the other games' caches are theirs
self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(C);
  await Promise.allSettled(KEEP.map(u => fetch(new Request(u, { cache: 'reload' })).then(r => r.ok && c.put(u, r))));
  await self.skipWaiting();
})()));
self.addEventListener('activate', e => e.waitUntil((async () => {
  const ks = await caches.keys(), was = ks.some(before);
  await Promise.all(ks.filter(k => (mine(k) && k !== C) || before(k)).map(k => caches.delete(k)));
  await self.clients.claim();
  if (was) for (const c of await self.clients.matchAll({ type: 'window' })) if (c.frameType === 'top-level') c.navigate(c.url).catch(() => {});
})()));
self.addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url);
  if (q.method !== 'GET' || u.origin !== location.origin || !u.href.startsWith(self.registration.scope) || q.headers.has('range') || /\/(version\.json|sw\.js)$/.test(u.pathname)) return;
  const home = new URL('./', self.registration.scope).pathname;
  if (q.mode === 'navigate') {
    if (u.pathname !== home && u.pathname !== home + 'index.html') return;
    return e.respondWith((async () => {
      const c = await caches.open(C), kept = await c.match('./');
      const net = fetch(q, { cache: 'no-cache' }).then(r => { if (r.ok && !r.redirected) e.waitUntil(c.put('./', r.clone())); return r; });
      if (!kept) return net;                                           // a line that hangs gets the kept page after four seconds
      return Promise.race([net.catch(() => kept), new Promise(f => setTimeout(() => f(kept), 4000))]).then(r => r.ok || !r.status ? r : kept);
    })());
  }
  const rel = u.pathname.slice(home.length) + u.search;
  if (!KEEP.includes(rel)) return;                                     // everything else (the sounds other games take from here) goes straight to the internet
  e.respondWith(caches.open(C).then(c => c.match(rel)).then(r => r || fetch(q)));
});
