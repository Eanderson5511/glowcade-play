// Keeps the whole game on the device, so it opens at once and works without internet. A new version replaces the old one.
// The one before stays too, so a game that is still running keeps its own files.
const MY = 'glowcade-life-' + new URL('./', location).pathname.replace(/[^a-z0-9]+/gi, '_') + '-', C = MY + '2.1.0', FILES = ["./","style-1e802453.css","app-RU7R5UCR.js","world-IWQM62RO.js","net-DTK65GEX.js","room-K2DKZG2G.js","chunk-P4FECLYJ.js","chunk-JOYVLVHG.js","qrcode-OGUXDF42.js","lilita.woff2","nunito.woff2","icon-192.png","manifest.webmanifest"];
const own = n => n.startsWith(MY), old = n => /^glowcade-life-\d/.test(n);
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => { const mine = k.filter(own).filter(n => n !== C); return Promise.all([...mine.slice(0, -1), ...k.filter(old)].map(n => caches.delete(n))); }).then(() => self.clients.claim())));
const kept = async (q, o) => { const a = await (await caches.open(C)).match(q, o); if (a) return a; for (const n of (await caches.keys()).filter(own).reverse()) { const b = await (await caches.open(n)).match(q, o); if (b) return b; } };
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin || /(version\.json|\.mp4)$/.test(u.pathname) || e.request.headers.has('range')) return;
  if (e.request.mode === 'navigate') return e.respondWith(Promise.race([fetch(e.request.url, { cache: 'no-cache' }).then(r => { if (!r.ok || r.redirected) throw 0; const k = r.clone(); if (/\/(index\.html)?$/.test(u.pathname)) caches.open(C).then(c => c.put('./', k)); return r; }), new Promise((_, n) => setTimeout(n, 3500))]).catch(() => kept('./').then(r => r || fetch(e.request))));
  e.respondWith(kept(e.request, { ignoreSearch: true }).then(r => r || fetch(e.request)));
});
