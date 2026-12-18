// Compiled from src/services/PwaService.ts
export class PwaService {
  deferredPrompt = null;

  async init(onInstallable, onInstalled) {
    window.addEventListener('beforeinstallprompt', (event) => {
      event.preventDefault();
      this.deferredPrompt = event;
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

  async promptInstall() {
    if (!this.deferredPrompt) return;
    await this.deferredPrompt.prompt();
    await this.deferredPrompt.userChoice;
    this.deferredPrompt = null;
  }
}
