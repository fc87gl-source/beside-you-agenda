// Agenda Beside You – internetul întâi, copia locală când nu e net; notificări cât aplicația e pornită.
const C = 'beside-v1';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('beside-') && x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin || e.request.headers.has('range')) return;
  const keep = r => { if (r.ok) { const c = r.clone(); e.waitUntil(caches.open(C).then(x => x.put(e.request, c)).catch(() => { })); } return r; };
  // imaginile și cititorul de text nu se schimbă des: din copie, împrospătate în fundal
  if (/\/(?:img|ocr)\//.test(u.pathname)) { e.respondWith(caches.match(e.request).then(h => { const n = fetch(e.request).then(keep); if (h) { e.waitUntil(n.catch(() => { })); return h; } return n; })); return; }
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(keep).catch(async () => (await caches.match(e.request, { ignoreSearch: true })) || (e.request.mode === 'navigate' && await caches.match('./')) || Response.error()));
});
self.addEventListener('notificationclick', e => { e.notification.close(); e.waitUntil(self.clients.matchAll({ type: 'window' }).then(c => c[0] ? c[0].focus() : self.clients.openWindow('./'))); });
