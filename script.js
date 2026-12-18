/**
 * @fileoverview Composition Root — punctul de intrare al aplicației.
 * Echivalent C#: `Program.cs` unde se configurează Dependency Injection și se pornește aplicația.
 */

import { CbtQuestionRepository } from './js/data/CbtQuestionRepository.js';
import { EventBus } from './js/services/EventBus.js';
import { PwaService } from './js/services/PwaService.js';
import { QuizEngine } from './js/services/QuizEngine.js';
import { StorageService } from './js/services/StorageService.js';
import { QuizController } from './js/ui/QuizController.js';
import { QuizScreen } from './js/ui/QuizScreen.js';
import { ResultScreen } from './js/ui/ResultScreen.js';
import { StartScreen } from './js/ui/StartScreen.js';

/**
 * Asamblează graful de dependențe (Manual DI Container) și pornește controller-ul.
 */
function bootstrap() {
  // 1. Infrastructură & Servicii Singleton
  const eventBus = new EventBus();
  const storage = new StorageService('cbt_quiz_');
  const pwaService = new PwaService(eventBus);

  // 2. Date & Motor de Domeniu
  const repository = new CbtQuestionRepository();
  const engine = new QuizEngine(repository, eventBus);

  // 3. Ecrane UI (moștenesc BaseScreen)
  const startScreen = new StartScreen();
  const quizScreen = new QuizScreen();
  const resultScreen = new ResultScreen();

  // 4. Controller principal
  const controller = new QuizController({
    repository,
    engine,
    storage,
    pwaService,
    eventBus,
    startScreen,
    quizScreen,
    resultScreen,
  });

  controller.initialize();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootstrap);
} else {
  bootstrap();
}
