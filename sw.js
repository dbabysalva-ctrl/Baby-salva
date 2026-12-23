/* D’Baby Salva · Service Worker
 * Sube VERSION cada vez que cambies archivos del "app shell" para refrescar la caché. */
const VERSION = 'v9';
const SHELL = `dbs-shell-${VERSION}`;
const RUNTIME = `dbs-runtime-${VERSION}`;
const OFFLINE_URL = '/offline.html';

const PRECACHE = [
  '/',
  '/offline.html',
  '/manifest.webmanifest',
  '/config.js', '/css/styles.css', '/js/app.js', '/js/scene.js',
  '/consent.js',
  '/legal.css',
  '/pwa.js',
  '/assets/logo.webp',
  '/assets/bunny.webp',
  '/assets/favicon.png',
  '/assets/icon-192.png',
  '/assets/icon-512.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(SHELL)
      // allSettled: si un archivo falla, el resto igual se guarda
      .then((cache) => Promise.allSettled(PRECACHE.map((u) => cache.add(new Request(u, { cache: 'reload' })))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => ![SHELL, RUNTIME].includes(k)).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', (event) => {
  if (event.data === 'SKIP_WAITING') self.skipWaiting();
});

const isSupabase = (url) => url.hostname.endsWith('.supabase.co');

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;                       // pedidos, pagos, login: siempre a la red
  const url = new URL(req.url);

  if (isSupabase(url)) return;                            // datos, auth, RPC y storage: nunca desde caché
  if (url.pathname.startsWith('/admin') || url.pathname.startsWith('/erp')) {
    // Panel: red primero (sin guardar datos sensibles), solo fallback offline
    if (req.mode === 'navigate') {
      event.respondWith(fetch(req).catch(() => caches.match(OFFLINE_URL)));
    }
    return;
  }

  // Navegación (HTML): red primero, caché y página offline como respaldo
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res.ok && url.origin === location.origin) {
            const copy = res.clone();
            caches.open(SHELL).then((c) => c.put(req, copy));
          }
          return res;
        })
        .catch(async () => (await caches.match(req)) || (await caches.match('/')) || caches.match(OFFLINE_URL))
    );
    return;
  }

  // Imágenes de la tienda y librerías versionadas (jsDelivr): caché primero
  const sameOriginAsset = url.origin === location.origin && /\.(?:webp|png|jpg|jpeg|svg|ico|woff2?)$/i.test(url.pathname);
  const pinnedCdn = url.hostname === 'cdn.jsdelivr.net';
  const fonts = url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com';
  if (sameOriginAsset || pinnedCdn || fonts) {
    event.respondWith(
      caches.match(req).then((hit) => hit || fetch(req).then((res) => {
        if (res.ok || res.type === 'opaque') {
          const copy = res.clone();
          caches.open(RUNTIME).then((c) => c.put(req, copy));
        }
        return res;
      }).catch(() => hit))
    );
    return;
  }

  // JS/CSS propios (config.js, consent.js…): stale-while-revalidate
  if (url.origin === location.origin) {
    event.respondWith(
      caches.match(req).then((hit) => {
        const net = fetch(req).then((res) => {
          if (res.ok) { const copy = res.clone(); caches.open(SHELL).then((c) => c.put(req, copy)); }
          return res;
        }).catch(() => hit);
        return hit || net;
      })
    );
  }
});
