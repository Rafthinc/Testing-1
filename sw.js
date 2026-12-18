/**
 * @fileoverview Service Worker pentru CBT Quiz PWA.
 * Strategii:
 * - Precache complet al App Shell-ului la `install` pentru funcționare 100% offline.
 * - Curățarea cache-urilor vechi la `activate`.
 * - Network-First cu fallback la cache pentru navigări HTML.
 * - Cache-First cu revalidare în fundal (Stale-While-Revalidate) pentru resurse statice.
 */

const CACHE_VERSION = 'cbt-quiz-v1.0.0';

const STATIC_ASSETS = [
  './',
  './index.html',
  './style.css',
  './script.js',
  './manifest.json',
  './icons/icon.svg',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
  './js/enums/QuizEnums.js',
  './js/models/Question.js',
  './js/models/AnswerRecord.js',
  './js/models/QuizResult.js',
  './js/data/CbtQuestionRepository.js',
  './js/services/EventBus.js',
  './js/services/StorageService.js',
  './js/services/QuizEngine.js',
  './js/services/PwaService.js',
  './js/ui/BaseScreen.js',
  './js/ui/StartScreen.js',
  './js/ui/QuizScreen.js',
  './js/ui/ResultScreen.js',
  './js/ui/QuizController.js',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_VERSION).then((cache) => cache.addAll(STATIC_ASSETS))
  );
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

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

self.addEventListener('fetch', (event) => {
  const { request } = event;

  // Interceptăm doar cererile GET de pe aceeași origine
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Navigări HTML: Network-First cu fallback la index.html din cache
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          const clone = response.clone();
          caches.open(CACHE_VERSION).then((cache) => cache.put(request, clone));
          return response;
        })
        .catch(() => caches.match('./index.html'))
    );
    return;
  }

  // Resurse statice: Cache-First cu actualizare în fundal (Stale-While-Revalidate)
  event.respondWith(
    caches.match(request).then((cachedResponse) => {
      const networkFetch = fetch(request)
        .then((networkResponse) => {
          if (networkResponse && networkResponse.status === 200) {
            const clone = networkResponse.clone();
            caches.open(CACHE_VERSION).then((cache) => cache.put(request, clone));
          }
          return networkResponse;
        })
        .catch(() => cachedResponse);

      return cachedResponse || networkFetch;
    })
  );
});
