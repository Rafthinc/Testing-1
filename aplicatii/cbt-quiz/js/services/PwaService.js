/**
 * @fileoverview Serviciu dedicat ciclului de viață PWA:
 * înregistrarea Service Worker-ului, instalare (`beforeinstallprompt`),
 * detectarea stării offline/online și actualizarea versiunilor noi.
 */

import { QuizEvent } from '../enums/QuizEnums.js';

export class PwaService {
  /** @type {import('./EventBus.js').EventBus} */
  #eventBus;
  /** @type {any | null} */
  #deferredInstallPrompt = null;
  /** @type {ServiceWorkerRegistration | null} */
  #registration = null;
  /** @type {ServiceWorker | null} */
  #waitingWorker = null;

  /**
   * @param {import('./EventBus.js').EventBus} eventBus
   */
  constructor(eventBus) {
    this.#eventBus = eventBus;
  }

  /** @returns {boolean} */
  get isOnline() {
    return navigator.onLine;
  }

  /** @returns {boolean} */
  get canInstall() {
    return this.#deferredInstallPrompt !== null;
  }

  /**
   * Inițializează ascultătorii PWA și înregistrează Service Worker-ul.
   */
  async init() {
    this.#bindConnectivityEvents();
    this.#bindInstallEvents();
    await this.#registerServiceWorker();
  }

  /**
   * Declanșează fereastra nativă de instalare PWA.
   * @returns {Promise<'accepted' | 'dismissed' | 'unavailable'>}
   */
  async promptInstall() {
    if (!this.#deferredInstallPrompt) {
      return 'unavailable';
    }

    this.#deferredInstallPrompt.prompt();
    const { outcome } = await this.#deferredInstallPrompt.userChoice;
    this.#deferredInstallPrompt = null;

    if (outcome === 'accepted') {
      this.#eventBus.emit(QuizEvent.PWA_INSTALLED);
    }

    return outcome;
  }

  /**
   * Aplică o versiune nouă de Service Worker aflată în așteptare.
   */
  applyUpdate() {
    if (this.#waitingWorker) {
      this.#waitingWorker.postMessage({ type: 'SKIP_WAITING' });
    }
  }

  #bindConnectivityEvents() {
    const notify = () => {
      this.#eventBus.emit(QuizEvent.PWA_CONNECTIVITY_CHANGED, {
        isOnline: navigator.onLine,
      });
    };

    window.addEventListener('online', notify);
    window.addEventListener('offline', notify);
    notify();
  }

  #bindInstallEvents() {
    window.addEventListener('beforeinstallprompt', (event) => {
      event.preventDefault();
      this.#deferredInstallPrompt = event;
      this.#eventBus.emit(QuizEvent.PWA_INSTALLABLE, true);
    });

    window.addEventListener('appinstalled', () => {
      this.#deferredInstallPrompt = null;
      this.#eventBus.emit(QuizEvent.PWA_INSTALLED);
    });
  }

  async #registerServiceWorker() {
    if (!('serviceWorker' in navigator)) {
      return;
    }

    // Service Worker funcționează doar pe HTTPS sau localhost
    const isSecureContext =
      window.location.protocol === 'https:' ||
      window.location.hostname === 'localhost' ||
      window.location.hostname === '127.0.0.1';

    if (!isSecureContext) {
      console.info('[PwaService] Service Worker necesită localhost sau HTTPS.');
      return;
    }

    try {
      this.#registration = await navigator.serviceWorker.register('./sw.js', {
        scope: './',
      });

      if (this.#registration.waiting) {
        this.#waitingWorker = this.#registration.waiting;
        this.#eventBus.emit(QuizEvent.PWA_UPDATE_AVAILABLE);
      }

      this.#registration.addEventListener('updatefound', () => {
        const newWorker = this.#registration?.installing;
        if (!newWorker) return;

        newWorker.addEventListener('statechange', () => {
          if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
            this.#waitingWorker = newWorker;
            this.#eventBus.emit(QuizEvent.PWA_UPDATE_AVAILABLE);
          }
        });
      });

      let refreshing = false;
      navigator.serviceWorker.addEventListener('controllerchange', () => {
        if (refreshing) return;
        refreshing = true;
        window.location.reload();
      });
    } catch (error) {
      console.warn('[PwaService] Înregistrarea Service Worker a eșuat:', error);
    }
  }
}
