/**
 * Serviciu PWA simplu pentru înregistrarea Service Worker-ului și instalare pe telefon.
 */

export class PwaService {
  private deferredPrompt: { prompt(): Promise<void>; userChoice: Promise<{ outcome: string }> } | null = null;

  public async init(onInstallable: () => void, onInstalled: () => void): Promise<void> {
    window.addEventListener('beforeinstallprompt', (event) => {
      event.preventDefault();
      this.deferredPrompt = event as unknown as {
        prompt(): Promise<void>;
        userChoice: Promise<{ outcome: string }>;
      };
      onInstallable();
    });

    window.addEventListener('appinstalled', () => {
      this.deferredPrompt = null;
      onInstalled();
    });

    if ('serviceWorker' in navigator) {
      const isSecure =
        window.location.protocol === 'https:' ||
        window.location.hostname === 'localhost' ||
        window.location.hostname === '127.0.0.1';
      if (isSecure) {
        try {
          await navigator.serviceWorker.register('./sw.js', { scope: './' });
        } catch {
          // Ignoră local
        }
      }
    }
  }

  public async promptInstall(): Promise<void> {
    if (!this.deferredPrompt) return;
    await this.deferredPrompt.prompt();
    await this.deferredPrompt.userChoice;
    this.deferredPrompt = null;
  }
}
