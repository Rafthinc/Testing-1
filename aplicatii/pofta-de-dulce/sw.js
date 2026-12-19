/**
 * Service Worker pentru PWA-ul „18:15 — Pofta de Dulce | Visual Novel CBT”.
 */

const CACHE_VERSION = 'cbt-vn-dulce-v1.1.0';

const STATIC_ASSETS = [
  './',
  './index.html',
  './style.css',
  './manifest.json',
  './icons/icon.svg',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './assets/scenes/scene-home-arrival.jpg',
  './assets/scenes/scene-kitchen-temptation.jpg',
  './assets/scenes/scene-sofa-pause.jpg',
  './assets/scenes/scene-calm-tea.jpg',
  './dist/main.js',
  './dist/config/AppConfig.js',
  './dist/enums/StoryEnums.js',
  './dist/models/CravingMetrics.js',
  './dist/models/StoryBeat.js',
  './dist/data/ArrivingHomeSweetsStory.js',
  './dist/services/EventBus.js',
  './dist/services/StorageService.js',
  './dist/services/VisualNovelEngine.js',
  './dist/services/PwaService.js',
  './dist/ui/TypewriterEffect.js',
  './dist/ui/VisualNovelStageView.js',
  './dist/ui/EndingOverlayView.js',
  './dist/ui/AppController.js',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_VERSION).then((cache) => cache.addAll(STATIC_ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((k) => k !== CACHE_VERSION).map((k) => caches.delete(k)))
      )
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
          caches.open(CACHE_VERSION).then((cache) => cache.put(request, clone));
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
            caches.open(CACHE_VERSION).then((cache) => cache.put(request, clone));
          }
          return res;
        })
        .catch(() => cached);

      return cached || network;
    })
  );
});
