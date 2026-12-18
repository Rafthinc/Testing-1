// Compiled from src/services/PwaService.ts
export class PwaService {
  eventBus;
  deferredPrompt = null;

  constructor(eventBus) {
    this.eventBus = eventBus;
  }

  async init() {
    const notifyConnectivity = () => {
      this.eventBus.emit('pwa:connectivity', navigator.onLine);
    };

    window.addEventListener('online', notifyConnectivity);
    window.addEventListener('offline', notifyConnectivity);
    notifyConnectivity();

    window.addEventListener('beforeinstallprompt', (event) => {
      event.preventDefault();
      this.deferredPrompt = event;
      this.eventBus.emit('pwa:installable', true);
    });

    window.addEventListener('appinstalled', () => {
      this.deferredPrompt = null;
      this.eventBus.emit('pwa:installed', undefined);
    });

    await this.registerServiceWorker();
  }

  async promptInstall() {
    if (!this.deferredPrompt) return;
    await this.deferredPrompt.prompt();
    const { outcome } = await this.deferredPrompt.userChoice;
    this.deferredPrompt = null;
    if (outcome === 'accepted') {
      this.eventBus.emit('pwa:installed', undefined);
    }
  }

  async registerServiceWorker() {
    if (!('serviceWorker' in navigator)) return;
    const isSecure =
      window.location.protocol === 'https:' ||
      window.location.hostname === 'localhost' ||
      window.location.hostname === '127.0.0.1';
    if (!isSecure) return;

    try {
      await navigator.serviceWorker.register('./sw.js', { scope: './' });
    } catch (error) {
      console.warn('[PwaService] Service Worker registration failed:', error);
    }
  }
}
