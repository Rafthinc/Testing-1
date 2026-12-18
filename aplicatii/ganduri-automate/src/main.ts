/**
 * Composition Root (`main.ts` — echivalent C# `Program.cs`).
 */

import { AnalyticsService } from './services/AnalyticsService.js';
import { JournalStorage } from './services/JournalStorage.js';
import { PwaService } from './services/PwaService.js';
import { AppController } from './ui/AppController.js';
import { ChartRenderer } from './ui/ChartRenderer.js';

function bootstrap(): void {
  const storage = new JournalStorage();
  const analytics = new AnalyticsService();
  const charts = new ChartRenderer();
  const pwa = new PwaService();

  const controller = new AppController(storage, analytics, charts, pwa);
  void controller.initialize();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootstrap);
} else {
  bootstrap();
}
