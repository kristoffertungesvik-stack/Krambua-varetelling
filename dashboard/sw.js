/* Service worker for kontrollsenteret: berre sjølve sida og ikona blir lagra, aldri data frå GitHub. */
const CACHE = 'krambua-kontrollsenter-v1';
const SHELL = ['./', './manifest.json', './icon-192.png', './icon-512.png', './apple-touch-icon.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== CACHE && x.startsWith('krambua-kontrollsenter')).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== self.location.origin) return;
  if (r.mode === 'navigate'){
    /* nettverk først, så nye versjonar alltid blir brukte; lagra kopi berre når nettet manglar */
    e.respondWith(fetch(r, {cache:'no-store'}).then(res => { const cp = res.clone(); caches.open(CACHE).then(c => c.put('./', cp)); return res; }).catch(() => caches.match('./')));
    return;
  }
  if (SHELL.some(p => r.url.endsWith(p.replace('./', '/')))) e.respondWith(caches.match(r).then(m => m || fetch(r)));
});
