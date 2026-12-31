const CACHE_NAME = 'helios-live-v1.1.4';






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

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(ASSETS_TO_CACHE);
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  if (event.request.mode === 'navigate') {
    event.respondWith(
      fetch(event.request)
        .then((response) => {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
          return response;
        })
        .catch(() => caches.match('./index.html'))
    );
    return;
  }

  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      if (cachedResponse) return cachedResponse;

      return fetch(event.request).then((networkResponse) => {
        if (networkResponse && (networkResponse.status === 200 || networkResponse.type === 'opaque')) {
          const copy = networkResponse.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
        }
        return networkResponse;
      });
    })
  );
});
