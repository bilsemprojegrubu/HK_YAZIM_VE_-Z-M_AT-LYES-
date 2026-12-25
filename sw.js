// Önce ağdan al (güncellemeler hemen gelsin), internet yoksa önbellekten aç.
const AD = 'yazim-atolyesi-1';
const DOSYALAR = ['./', 'src/Yazim-ve-Cozum-Atolyesi.html', 'manifest.webmanifest', 'icons/192.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(AD).then(c => c.addAll(DOSYALAR)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || !r.url.startsWith(self.registration.scope)) return;
  e.respondWith(fetch(r).then(y => {
    if (y.ok) { const k = y.clone(); e.waitUntil(caches.open(AD).then(c => c.put(r, k))); }
    return y;
  }).catch(() => caches.match(r, { ignoreSearch: true }).then(y => y || Response.error())));
});
