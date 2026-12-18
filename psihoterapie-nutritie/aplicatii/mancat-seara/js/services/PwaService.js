/**
 * @fileoverview Serviciu PWA pentru instalare, mod offline și înregistrare Service Worker.
 */

import { SimulatorEvent } from '../enums/SimulatorEnums.js';

export class PwaService {
  /** @type {import('./EventBus.js').EventBus} */
  #eventBus;
  /** @type {any | null} */
  #deferredPrompt = null;

  /**
   * @param {import('./EventBus.js').EventBus} eventBus
   */
  constructor(eventBus) {
    this.#eventBus = eventBus;
  }

  async init() {
    const notifyOnline = () => {
      this.#eventBus.emit(SimulatorEvent.PWA_CONNECTIVITY_CHANGED, {
        isOnline: navigator.onLine,
      });
    };

    window.addEventListener('online', notifyOnline);
    window.addEventListener('offline', notifyOnline);
    notifyOnline();

    window.addEventListener('beforeinstallprompt', (event) => {
      event.preventDefault();
      this.#deferredPrompt = event;
      this.#eventBus.emit(SimulatorEvent.PWA_INSTALLABLE, true);
    });

    window.addEventListener('appinstalled', () => {
      this.#deferredPrompt = null;
      this.#eventBus.emit(SimulatorEvent.PWA_INSTALLED);
    });

    await this.#registerWorker();
  }

  async promptInstall() {
    if (!this.#deferredPrompt) return 'unavailable';
    this.#deferredPrompt.prompt();
    const { outcome } = await this.#deferredPrompt.userChoice;
    this.#deferredPrompt = null;
    if (outcome === 'accepted') {
      this.#eventBus.emit(SimulatorEvent.PWA_INSTALLED);
    }
    return outcome;
  }

  async #registerWorker() {
    if (!('serviceWorker' in navigator)) return;

    const isSecure =
      window.location.protocol === 'https:' ||
      window.location.hostname === 'localhost' ||
      window.location.hostname === '127.0.0.1';

    if (!isSecure) return;

    try {
      await navigator.serviceWorker.register('./sw.js', { scope: './' });
    } catch (error) {
      console.warn('[PwaService] Înregistrare SW eșuată:', error);
    }
  }
}
