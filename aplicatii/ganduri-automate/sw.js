/**
 * Service Worker pentru PWA-ul „Gânduri Automate — Conștientizare & Jurnal”.
 */

const CACHE_VERSION = 'ganduri-automate-v1.0.0';

const STATIC_ASSETS = [
  './',
  './index.html',
  './style.css',
  './manifest.json',
  './icons/icon.svg',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './assets/examples/ex-dog-anxiety.jpg',
  './assets/examples/ex-dog-joy.jpg',
  './assets/examples/ex-classroom-anger.jpg',
  './assets/examples/ex-work-sadness.jpg',
  './dist/main.js',
  './dist/config/AppConfig.js',
  './dist/enums/AppEnums.js',
  './dist/models/ThoughtEntry.js',
  './dist/data/ClinicalCatalog.js',
  './dist/services/JournalStorage.js',
  './dist/services/AnalyticsService.js',
  './dist/services/PwaService.js',
  './dist/ui/ChartRenderer.js',
  './dist/ui/AppController.js',
];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE_VERSION).then((c) => c.addAll(STATIC_ASSETS)));
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((res) => {
          const clone = res.clone();
          caches.open(CACHE_VERSION).then((c) => c.put(request, clone));
          return res;
        })
        .catch(() => caches.match('./index.html'))
    );
    return;
  }

  event.respondWith(
    caches.match(request).then((cached) => {
      const network = fetch(request)
        .then((res) => {
          if (res && res.status === 200) {
            const clone = res.clone();
            caches.open(CACHE_VERSION).then((c) => c.put(request, clone));
          }
          return res;
        })
        .catch(() => cached);
      return cached || network;
    })
  );
});
