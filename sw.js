
const CACHE_NAME = 'helios-live-core-v1';
const ASSETS_TO_CACHE = [
  './',
  './index.html',
  './textures/2k_sun.jpg',
  './textures/2k_moon.jpg',
  './textures/2k_mercury.jpg',
  './textures/2k_venus_atmosphere.jpg',
  './textures/2k_venus_surface.jpg',
  './textures/2k_mars.jpg',
  './textures/2k_jupiter.jpg',
  './textures/2k_saturn.jpg',
  './textures/2k_saturn_ring_alpha.png',
  './textures/2k_uranus.jpg',
  './textures/2k_neptune.jpg',
  './textures/2k_pluto.jpg',
  './textures/2k_stars.jpg',
  './textures/2k_stars_milky_way.jpg'
];

self.addEventListener('install', (e) => {
  self.skipWaiting();
  e.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS_TO_CACHE))
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const isHTML = e.request.mode === 'navigate' || e.request.url.endsWith('.html') || e.request.url.endsWith('/');
  if (isHTML) {
    // Always fetch latest index.html online, fallback to cache offline
    e.respondWith(
      fetch(e.request)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(e.request, copy));
          return res;
        })
        .catch(() => caches.match(e.request))
    );
  } else {
    // Cache-First for heavy 2K textures & CDN scripts (zero extra data!)
    e.respondWith(
      caches.match(e.request).then((cached) => cached || fetch(e.request))
    );
  }
});





