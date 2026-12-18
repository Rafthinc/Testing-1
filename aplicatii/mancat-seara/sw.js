/**
 * @fileoverview Service Worker pentru PWA-ul independent „Ora 22:15 — Simulator CBT & Nutriție”.
 */

const CACHE_VERSION = 'cbt-sim-evening-v1.0.0';

const STATIC_ASSETS = [
  './',
  './index.html',
  './style.css',
  './script.js',
  './manifest.json',
  './icons/icon.svg',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './js/config/AppConfig.js',
  './js/enums/SimulatorEnums.js',
  './js/models/MeterState.js',
  './js/models/Choice.js',
  './js/models/StoryNode.js',
  './js/models/SimulationSummary.js',
  './js/data/EveningEatingScenario.js',
  './js/services/EventBus.js',
  './js/services/StorageService.js',
  './js/services/DialogueEngine.js',
  './js/services/PwaService.js',
  './js/ui/TypewriterController.js',
  './js/ui/SceneIllustrationView.js',
  './js/ui/VisualNovelView.js',
  './js/ui/SummaryView.js',
  './js/ui/SimulatorController.js',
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
        Promise.all(
          keys
            .filter((key) => key !== CACHE_VERSION)
            .map((oldKey) => caches.delete(oldKey))
        )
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
