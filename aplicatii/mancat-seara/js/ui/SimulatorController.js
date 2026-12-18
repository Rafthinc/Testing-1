/**
 * @fileoverview Controller principal (Mediator) al Simulatorului CBT–Nutrițional.
 * Coordonează ecranul Intro, VisualNovelView, SummaryView, DialogueEngine, StorageService și PwaService.
 */

import { AppConfig } from '../config/AppConfig.js';
import { SimulatorEvent } from '../enums/SimulatorEnums.js';

export class SimulatorController {
  /** @type {import('../services/DialogueEngine.js').DialogueEngine} */
  #engine;
  /** @type {import('../services/StorageService.js').StorageService} */
  #storage;
  /** @type {import('../services/PwaService.js').PwaService} */
  #pwaService;
  /** @type {import('../services/EventBus.js').EventBus} */
  #eventBus;
  /** @type {import('./VisualNovelView.js').VisualNovelView} */
  #vnView;
  /** @type {import('./SummaryView.js').SummaryView} */
  #summaryView;

  /** @type {HTMLElement} */
  #introScreen;
  /** @type {HTMLElement} */
  #introEndingsBadge;
  /** @type {import('../models/SimulationSummary.js').SimulationSummary | null} */
  #latestSummary = null;

  /**
   * Constructor Injection (DI).
   * @param {Object} deps
   * @param {import('../services/DialogueEngine.js').DialogueEngine} deps.engine
   * @param {import('../services/StorageService.js').StorageService} deps.storage
   * @param {import('../services/PwaService.js').PwaService} deps.pwaService
   * @param {import('../services/EventBus.js').EventBus} deps.eventBus
   * @param {import('./VisualNovelView.js').VisualNovelView} deps.vnView
   * @param {import('./SummaryView.js').SummaryView} deps.summaryView
   */
  constructor({ engine, storage, pwaService, eventBus, vnView, summaryView }) {
    this.#engine = engine;
    this.#storage = storage;
    this.#pwaService = pwaService;
    this.#eventBus = eventBus;
    this.#vnView = vnView;
    this.#summaryView = summaryView;

    this.#introScreen = /** @type {HTMLElement} */ (document.getElementById('intro-screen'));
    this.#introEndingsBadge = /** @type {HTMLElement} */ (document.getElementById('intro-endings-badge'));
  }

  async initialize() {
    this.#bindIntroAndChrome();
    this.#bindViewHandlers();
    this.#subscribeToEvents();

    this.#vnView.setShowClinicalHints(this.#storage.getShowClinicalHints());
    this.#updateIntroEndingsBadge();
    this.#showScreen('intro');

    await this.#pwaService.init();
  }

  /**
   * @param {'intro' | 'stage' | 'summary'} target
   */
  #showScreen(target) {
    if (target === 'intro') {
      this.#introScreen.classList.add('active');
      this.#introScreen.removeAttribute('aria-hidden');
      this.#vnView.hide();
      this.#summaryView.hide();
    } else if (target === 'stage') {
      this.#introScreen.classList.remove('active');
      this.#introScreen.setAttribute('aria-hidden', 'true');
      this.#summaryView.hide();
      this.#vnView.show();
    } else {
      this.#introScreen.classList.remove('active');
      this.#introScreen.setAttribute('aria-hidden', 'true');
      this.#vnView.hide();
      this.#summaryView.show();
    }
  }

  #startSimulation() {
    this.#latestSummary = null;
    this.#showScreen('stage');
    this.#engine.start();
  }

  #openSummary() {
    const summary = this.#latestSummary ?? this.#engine.buildSummary();
    const discovered = this.#storage.getDiscoveredEndings();
    this.#summaryView.render(summary, discovered.length, this.#engine.totalEndingsCount);
    this.#showScreen('summary');
  }

  #updateIntroEndingsBadge() {
    const discovered = this.#storage.getDiscoveredEndings().length;
    this.#introEndingsBadge.textContent = `Finaluri explorate: ${discovered} / ${this.#engine.totalEndingsCount}`;
  }

  #bindIntroAndChrome() {
    const startBtn = document.getElementById('start-sim-btn');
    startBtn?.addEventListener('click', () => this.#startSimulation());

    const introVideoLink = /** @type {HTMLAnchorElement | null} */ (
      document.getElementById('intro-video-link')
    );
    if (introVideoLink && AppConfig.specialist.videoUrl) {
      introVideoLink.href = AppConfig.specialist.videoUrl;
      introVideoLink.textContent = AppConfig.specialist.videoLabel;
      introVideoLink.hidden = false;
    }

    const installBtn = document.getElementById('pwa-install-btn');
    installBtn?.addEventListener('click', async () => {
      await this.#pwaService.promptInstall();
    });
  }

  #bindViewHandlers() {
    this.#vnView.bindHandlers({
      onSelectChoice: (choiceId) => this.#engine.selectChoice(choiceId),
      onStepBack: () => this.#engine.stepBack(),
      onRestart: () => this.#startSimulation(),
      onOpenSummary: () => this.#openSummary(),
      onToggleHints: (show) => {
        this.#storage.saveShowClinicalHints(show);
        this.#vnView.setShowClinicalHints(show);
      },
    });

    this.#summaryView.bindReplay(() => this.#startSimulation());
  }

  #subscribeToEvents() {
    this.#eventBus.on(SimulatorEvent.NODE_ENTERED, (snapshot) => {
      this.#vnView.render(snapshot);
    });

    this.#eventBus.on(SimulatorEvent.SIMULATION_ENDED, (summary) => {
      this.#latestSummary = summary;
      const endingType = summary.endingNode.ending?.type;
      if (endingType) {
        this.#storage.markEndingDiscovered(endingType);
        this.#updateIntroEndingsBadge();
      }
    });

    const installBtn = document.getElementById('pwa-install-btn');
    const offlineBadge = document.getElementById('offline-badge');

    this.#eventBus.on(SimulatorEvent.PWA_INSTALLABLE, () => {
      if (installBtn) installBtn.hidden = false;
    });

    this.#eventBus.on(SimulatorEvent.PWA_INSTALLED, () => {
      if (installBtn) installBtn.hidden = true;
    });

    this.#eventBus.on(SimulatorEvent.PWA_CONNECTIVITY_CHANGED, ({ isOnline }) => {
      if (offlineBadge) offlineBadge.hidden = isOnline;
    });
  }
}
