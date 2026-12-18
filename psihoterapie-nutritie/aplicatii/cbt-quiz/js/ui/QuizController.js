/**
 * @fileoverview Controller / Mediator principal al aplicației.
 * Conectează serviciile de domeniu (QuizEngine, StorageService, PwaService) cu ecranele UI.
 * Echivalent C#: Presenter / ViewModel Coordinator (MVP / MVVM).
 */

import { QuizEvent, ScreenType } from '../enums/QuizEnums.js';

export class QuizController {
  /** @type {import('../data/CbtQuestionRepository.js').CbtQuestionRepository} */
  #repository;
  /** @type {import('../services/QuizEngine.js').QuizEngine} */
  #engine;
  /** @type {import('../services/StorageService.js').StorageService} */
  #storage;
  /** @type {import('../services/PwaService.js').PwaService} */
  #pwaService;
  /** @type {import('../services/EventBus.js').EventBus} */
  #eventBus;

  /** @type {import('./StartScreen.js').StartScreen} */
  #startScreen;
  /** @type {import('./QuizScreen.js').QuizScreen} */
  #quizScreen;
  /** @type {import('./ResultScreen.js').ResultScreen} */
  #resultScreen;
  /** @type {Map<string, import('./BaseScreen.js').BaseScreen>} */
  #screens;

  /** @type {{ category: string, difficulty: string, questionCount: number } | null} */
  #lastConfig = null;

  /**
   * Constructor Injection — toate dependențele sunt injectate din Composition Root (`script.js`).
   * @param {Object} deps
   * @param {import('../data/CbtQuestionRepository.js').CbtQuestionRepository} deps.repository
   * @param {import('../services/QuizEngine.js').QuizEngine} deps.engine
   * @param {import('../services/StorageService.js').StorageService} deps.storage
   * @param {import('../services/PwaService.js').PwaService} deps.pwaService
   * @param {import('../services/EventBus.js').EventBus} deps.eventBus
   * @param {import('./StartScreen.js').StartScreen} deps.startScreen
   * @param {import('./QuizScreen.js').QuizScreen} deps.quizScreen
   * @param {import('./ResultScreen.js').ResultScreen} deps.resultScreen
   */
  constructor({
    repository,
    engine,
    storage,
    pwaService,
    eventBus,
    startScreen,
    quizScreen,
    resultScreen,
  }) {
    this.#repository = repository;
    this.#engine = engine;
    this.#storage = storage;
    this.#pwaService = pwaService;
    this.#eventBus = eventBus;

    this.#startScreen = startScreen;
    this.#quizScreen = quizScreen;
    this.#resultScreen = resultScreen;

    this.#screens = new Map([
      [ScreenType.START, startScreen],
      [ScreenType.QUIZ, quizScreen],
      [ScreenType.RESULT, resultScreen],
    ]);
  }

  /**
   * Pornește aplicația: inițializează tema, shell-ul PWA, abonările la evenimente și ecranul inițial.
   */
  async initialize() {
    this.#applyTheme(this.#storage.getTheme());
    this.#bindGlobalChrome();
    this.#bindScreenHandlers();
    this.#subscribeToEvents();

    this.#showStartScreen();
    await this.#pwaService.init();
  }

  /**
   * Navighează polimorfic între ecrane (toate extind `BaseScreen`).
   * @param {string} targetScreenType
   */
  #navigateTo(targetScreenType) {
    for (const [type, screen] of this.#screens.entries()) {
      if (type === targetScreenType) {
        screen.show();
      } else {
        screen.hide();
      }
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  #showStartScreen() {
    this.#engine.stop();
    this.#startScreen.render({
      stats: this.#storage.getStats(),
      history: this.#storage.getHistory(),
    });
    this.#navigateTo(ScreenType.START);
  }

  /**
   * @param {{ category: string, difficulty: string, questionCount: number }} config
   */
  #startQuiz(config) {
    this.#lastConfig = { ...config };
    const started = this.#engine.start(config);
    if (started) {
      this.#navigateTo(ScreenType.QUIZ);
    }
  }

  #bindScreenHandlers() {
    this.#startScreen.bindHandlers({
      onStart: (config) => this.#startQuiz(config),
      onCountQuery: (criteria) => this.#repository.countByCriteria(criteria),
      onClearHistory: () => {
        this.#storage.clearHistory();
        this.#startScreen.render({
          stats: this.#storage.getStats(),
          history: this.#storage.getHistory(),
        });
      },
    });

    this.#quizScreen.bindHandlers({
      onSelectAnswer: (index) => this.#engine.submitAnswer(index),
      onNext: () => this.#engine.next(),
      onQuit: () => this.#showStartScreen(),
    });

    this.#resultScreen.bindHandlers({
      onRetry: () => {
        if (this.#lastConfig) {
          this.#startQuiz(this.#lastConfig);
        } else {
          this.#showStartScreen();
        }
      },
      onGoHome: () => this.#showStartScreen(),
    });
  }

  #subscribeToEvents() {
    this.#eventBus.on(QuizEvent.QUESTION_CHANGED, (snapshot) => {
      this.#quizScreen.render(snapshot);
    });

    this.#eventBus.on(QuizEvent.ANSWER_SUBMITTED, ({ record, snapshot }) => {
      this.#quizScreen.showAnswerFeedback(record, snapshot);
    });

    this.#eventBus.on(QuizEvent.TIMER_TICK, (elapsedSeconds) => {
      this.#quizScreen.updateTimer(elapsedSeconds);
    });

    this.#eventBus.on(QuizEvent.QUIZ_COMPLETED, (result) => {
      this.#storage.saveQuizResult(result);
      this.#resultScreen.render(result);
      this.#navigateTo(ScreenType.RESULT);
    });

    // Evenimente PWA
    const installBtn = document.getElementById('pwa-install-btn');
    const offlineBadge = document.getElementById('offline-badge');
    const updateBanner = document.getElementById('pwa-update-banner');

    this.#eventBus.on(QuizEvent.PWA_INSTALLABLE, () => {
      if (installBtn) installBtn.hidden = false;
    });

    this.#eventBus.on(QuizEvent.PWA_INSTALLED, () => {
      if (installBtn) installBtn.hidden = true;
    });

    this.#eventBus.on(QuizEvent.PWA_CONNECTIVITY_CHANGED, ({ isOnline }) => {
      if (offlineBadge) offlineBadge.hidden = isOnline;
    });

    this.#eventBus.on(QuizEvent.PWA_UPDATE_AVAILABLE, () => {
      if (updateBanner) updateBanner.hidden = false;
    });
  }

  #bindGlobalChrome() {
    const themeBtn = document.getElementById('theme-toggle-btn');
    if (themeBtn) {
      themeBtn.addEventListener('click', () => {
        const current = document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
        const next = current === 'dark' ? 'light' : 'dark';
        this.#applyTheme(next);
        this.#storage.saveTheme(next);
      });
    }

    const installBtn = document.getElementById('pwa-install-btn');
    if (installBtn) {
      installBtn.addEventListener('click', async () => {
        await this.#pwaService.promptInstall();
      });
    }

    const updateBtn = document.getElementById('pwa-update-btn');
    if (updateBtn) {
      updateBtn.addEventListener('click', () => {
        this.#pwaService.applyUpdate();
      });
    }
  }

  /**
   * @param {'light' | 'dark'} theme
   */
  #applyTheme(theme) {
    document.documentElement.dataset.theme = theme;
    const themeBtn = document.getElementById('theme-toggle-btn');
    if (themeBtn) {
      themeBtn.setAttribute(
        'aria-label',
        theme === 'dark' ? 'Comută la tema deschisă' : 'Comută la tema întunecată'
      );
      themeBtn.textContent = theme === 'dark' ? '☀' : '☾';
    }
  }
}
