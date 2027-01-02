// Keeps the whole game on the device, so it opens at once and works without internet. A new version replaces the old one.
const C = 'glowcade-life-1.2.0', FILES = ["./","style-c8476764.css","app-WGZ5MKPV.js","world-277U6RSN.js","net-DTK65GEX.js","room-V6TY6UAU.js","chunk-PX57V5X7.js","chunk-JOYVLVHG.js","qrcode-OGUXDF42.js","lilita.woff2","nunito.woff2","icon-192.png","manifest.webmanifest"];
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('glowcade-life-') && n !== C).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  if (e.request.mode === 'navigate') return e.respondWith(Promise.race([fetch(e.request).then(r => { if (!r.ok) throw 0; const k = r.clone(); caches.open(C).then(c => c.put('./', k)); return r; }), new Promise((_, n) => setTimeout(n, 3500))]).catch(() => caches.match('./').then(r => r || fetch(e.request))));
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(r => r || fetch(e.request)));
});
