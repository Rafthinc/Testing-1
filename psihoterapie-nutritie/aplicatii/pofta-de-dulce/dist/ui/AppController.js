// Compiled from src/ui/AppController.ts
import { SCENE_ASSETS } from '../enums/StoryEnums.js';

export class AppController {
  deps;
  coverScreen;
  coverEndingsBadge;
  latestReport = null;

  constructor(deps) {
    this.deps = deps;

    const cover = document.getElementById('cover-screen');
    const badge = document.getElementById('cover-endings-badge');
    if (!cover || !badge) {
      throw new Error('AppController: elementele ecranului de start lipsesc.');
    }
    this.coverScreen = cover;
    this.coverEndingsBadge = badge;
  }

  async initialize() {
    this.preloadScenes();
    this.bindCoverControls();
    this.bindViews();
    this.subscribeEvents();

    this.deps.stageView.setShowCbtTags(this.deps.storage.getShowCbtTags());
    this.updateCoverCounter();
    this.showCover();

    await this.deps.pwaService.init();
  }

  preloadScenes() {
    for (const src of Object.values(SCENE_ASSETS)) {
      const img = new Image();
      img.src = src;
    }
  }

  showCover() {
    this.coverScreen.classList.add('active');
    this.coverScreen.removeAttribute('aria-hidden');
    this.deps.stageView.hide();
    this.deps.endingView.hide();
  }

  startStory() {
    this.latestReport = null;
    this.coverScreen.classList.remove('active');
    this.coverScreen.setAttribute('aria-hidden', 'true');
    this.deps.endingView.hide();
    this.deps.stageView.show();
    this.deps.engine.start();
  }

  openEndingReport() {
    const report = this.latestReport ?? this.deps.engine.buildReport();
    if (!report) return;

    const discovered = this.deps.storage.getDiscoveredEndings();
    this.deps.endingView.render(report, discovered.length, this.deps.engine.totalEndingsCount);
    this.deps.endingView.show();
  }

  updateCoverCounter() {
    const count = this.deps.storage.getDiscoveredEndings().length;
    this.coverEndingsBadge.textContent = `Finaluri explorate: ${count} / ${this.deps.engine.totalEndingsCount}`;
  }

  bindCoverControls() {
    const startBtn = document.getElementById('cover-start-btn');
    startBtn?.addEventListener('click', () => this.startStory());

    const installBtn = document.getElementById('pwa-install-btn');
    installBtn?.addEventListener('click', () => {
      void this.deps.pwaService.promptInstall();
    });
  }

  bindViews() {
    this.deps.stageView.bindHandlers({
      onAdvanceLinear: () => {
        this.deps.engine.advanceLinear();
      },
      onSelectChoice: (choiceId) => this.deps.engine.selectChoice(choiceId),
      onStepBack: () => {
        this.deps.engine.stepBack();
      },
      onRestart: () => this.startStory(),
      onOpenEndingReport: () => this.openEndingReport(),
      onToggleTags: (show) => {
        this.deps.storage.saveShowCbtTags(show);
        this.deps.stageView.setShowCbtTags(show);
      },
    });

    this.deps.endingView.bindReplay(() => this.startStory());
  }

  subscribeEvents() {
    this.deps.eventBus.on('story:beatChanged', (snapshot) => {
      this.deps.stageView.render(snapshot);
    });

    this.deps.eventBus.on('story:ended', (report) => {
      this.latestReport = report;
      this.deps.storage.markEndingDiscovered(report.ending.id);
      this.updateCoverCounter();
    });

    const installBtn = document.getElementById('pwa-install-btn');
    const offlinePill = document.getElementById('offline-pill');

    this.deps.eventBus.on('pwa:installable', () => {
      if (installBtn) installBtn.hidden = false;
    });

    this.deps.eventBus.on('pwa:installed', () => {
      if (installBtn) installBtn.hidden = true;
    });

    this.deps.eventBus.on('pwa:connectivity', (isOnline) => {
      if (offlinePill) offlinePill.hidden = isOnline;
    });
  }
}
