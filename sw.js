/* ==========================================================================
   MAGNESIA CHRONICLES — Service Worker Offline Cache (PWA)
   ========================================================================== */

const CACHE_NAME = 'magnesia-chronicles-pwa-v3';

const PRECACHE_URLS = [
  './',
  './index.html',
  './manifest.json',
  './icons/icon.svg',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './styles/theme.css',
  './styles/hud.css',
  './styles/modals.css',
  './src/main.js',
  './src/config/firebaseConfig.js',
  './src/core/pixelArt.js',
  './src/core/audio.js',
  './src/core/storage.js',
  './src/core/cloud.js',
  './src/data/items.js',
  './src/data/monsters.js',
  './src/data/quests.js',
  './src/data/npcs.js',
  './src/data/maps.js',
  './src/engine/input.js',
  './src/engine/world.js',
  './src/engine/warnetSim.js',
  './src/engine/combat.js',
  './src/engine/game.js',
  './src/ui/title.js',
  './src/ui/auth.js',
  './src/ui/hud.js',
  './src/ui/modals.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(PRECACHE_URLS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((oldKey) => caches.delete(oldKey))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const reqUrl = new URL(event.request.url);

  // Untuk aset lokal game: cache-first dengan update latar belakang agar selalu siap offline
  if (reqUrl.origin === self.location.origin) {
    event.respondWith(
      caches.match(event.request, { ignoreSearch: true }).then((cached) => {
        const networkFetch = fetch(event.request)
          .then((res) => {
            if (res && res.ok) {
              const clone = res.clone();
              caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
            }
            return res;
          })
          .catch(() => cached || (event.request.mode === 'navigate' ? caches.match('./index.html') : undefined));

        return cached || networkFetch;
      })
    );
    return;
  }

  // Untuk resource eksternal (misal Google Fonts): network-first dengan fallback cache
  event.respondWith(
    fetch(event.request)
      .then((res) => {
        if (res && (res.ok || res.type === 'opaque')) {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        }
        return res;
      })
      .catch(() => caches.match(event.request))
  );
});
