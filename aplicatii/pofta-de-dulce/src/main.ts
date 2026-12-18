/**
 * Composition Root (`main.ts` — echivalent C# `Program.cs`).
 */

import { ArrivingHomeSweetsStory } from './data/ArrivingHomeSweetsStory.js';
import { IStoryEventMap } from './interfaces/StoryTypes.js';
import { EventBus } from './services/EventBus.js';
import { PwaService } from './services/PwaService.js';
import { StorageService } from './services/StorageService.js';
import { VisualNovelEngine } from './services/VisualNovelEngine.js';
import { AppController } from './ui/AppController.js';
import { EndingOverlayView } from './ui/EndingOverlayView.js';
import { VisualNovelStageView } from './ui/VisualNovelStageView.js';

function bootstrap(): void {
  const eventBus = new EventBus<IStoryEventMap>();
  const storage = new StorageService('cbt_vn_dulce_');
  const pwaService = new PwaService(eventBus);

  const story = new ArrivingHomeSweetsStory();
  const engine = new VisualNovelEngine(story, eventBus);

  const stageView = new VisualNovelStageView('stage-screen');
  const endingView = new EndingOverlayView('ending-screen');

  const controller = new AppController({
    engine,
    storage,
    pwaService,
    eventBus,
    stageView,
    endingView,
  });

  void controller.initialize();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootstrap);
} else {
  bootstrap();
}
