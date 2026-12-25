const CACHE_NAME = 'pn-sarbatori-v1.2.0';
const STATIC_ASSETS = [
  './',
  './index.html',
  './style.css?v=1.2.0',
  './app.js?v=1.2.0',
  './manifest.json',
  './icons/icon.svg',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './img/hero-cantar.jpg',
  './img/card-1-portii.jpg',
  './img/card-2-gazda.jpg',
  './img/card-3-reset.jpg',
  './img/card-4-vin.jpg',
  './img/card-5-portie.jpg',
  './img/card-6-caserola.jpg',
  './img/card-7-pauza.jpg',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(STATIC_ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    fetch(event.request)
      .then((response) => {
        if (response && response.status === 200 && response.type === 'basic') {
          const clone = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        }
        return response;
      })
      .catch(() => caches.match(event.request).then((cached) => cached || caches.match('./index.html')))
  );
});
