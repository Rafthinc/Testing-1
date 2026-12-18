/**
 * Serviciu PWA tipizat pentru instalare și înregistrare Service Worker.
 */

import { IStoryEventMap } from '../interfaces/StoryTypes.js';
import { EventBus } from './EventBus.js';

interface IBeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>;
  readonly userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export class PwaService {
  private readonly eventBus: EventBus<IStoryEventMap>;
  private deferredPrompt: IBeforeInstallPromptEvent | null = null;

  public constructor(eventBus: EventBus<IStoryEventMap>) {
    this.eventBus = eventBus;
  }

  public async init(): Promise<void> {
    const notifyConnectivity = (): void => {
      this.eventBus.emit('pwa:connectivity', navigator.onLine);
    };

    window.addEventListener('online', notifyConnectivity);
    window.addEventListener('offline', notifyConnectivity);
    notifyConnectivity();

    window.addEventListener('beforeinstallprompt', (event: Event) => {
      event.preventDefault();
      this.deferredPrompt = event as IBeforeInstallPromptEvent;
      this.eventBus.emit('pwa:installable', true);
    });

    window.addEventListener('appinstalled', () => {
      this.deferredPrompt = null;
      this.eventBus.emit('pwa:installed', undefined);
    });

    await this.registerServiceWorker();
  }

  public async promptInstall(): Promise<void> {
    if (!this.deferredPrompt) return;
    await this.deferredPrompt.prompt();
    const { outcome } = await this.deferredPrompt.userChoice;
    this.deferredPrompt = null;
    if (outcome === 'accepted') {
      this.eventBus.emit('pwa:installed', undefined);
    }
  }

  private async registerServiceWorker(): Promise<void> {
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
