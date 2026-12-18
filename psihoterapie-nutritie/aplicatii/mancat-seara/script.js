/**
 * @fileoverview Composition Root (echivalent C# `Program.cs`)
 * pentru proiectul separat „Simulator Interactiv CBT & Nutriție — Mâncatul de Seară”.
 */

import { EveningEatingScenario } from './js/data/EveningEatingScenario.js';
import { DialogueEngine } from './js/services/DialogueEngine.js';
import { EventBus } from './js/services/EventBus.js';
import { PwaService } from './js/services/PwaService.js';
import { StorageService } from './js/services/StorageService.js';
import { SimulatorController } from './js/ui/SimulatorController.js';
import { SummaryView } from './js/ui/SummaryView.js';
import { VisualNovelView } from './js/ui/VisualNovelView.js';

function bootstrap() {
  const eventBus = new EventBus();
  const storage = new StorageService('cbt_sim_evening_');
  const pwaService = new PwaService(eventBus);

  const scenario = new EveningEatingScenario();
  const engine = new DialogueEngine(scenario, eventBus);

  const vnView = new VisualNovelView('stage-screen');
  const summaryView = new SummaryView('summary-screen');

  const controller = new SimulatorController({
    engine,
    storage,
    pwaService,
    eventBus,
    vnView,
    summaryView,
  });

  controller.initialize();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootstrap);
} else {
  bootstrap();
}
