/**
 * Controller principal cu Constructor Injection (analog Presenter / ViewModel în C#).
 */

import { SCENE_ASSETS } from '../enums/StoryEnums.js';
import { ISimulationReport, IStoryEventMap } from '../interfaces/StoryTypes.js';
import { EventBus } from '../services/EventBus.js';
import { PwaService } from '../services/PwaService.js';
import { StorageService } from '../services/StorageService.js';
import { VisualNovelEngine } from '../services/VisualNovelEngine.js';
import { EndingOverlayView } from './EndingOverlayView.js';
import { VisualNovelStageView } from './VisualNovelStageView.js';

export interface IAppDependencies {
  readonly engine: VisualNovelEngine;
  readonly storage: StorageService;
  readonly pwaService: PwaService;
  readonly eventBus: EventBus<IStoryEventMap>;
  readonly stageView: VisualNovelStageView;
  readonly endingView: EndingOverlayView;
}

export class AppController {
  private readonly deps: IAppDependencies;
  private readonly coverScreen: HTMLElement;
  private readonly coverEndingsBadge: HTMLElement;
  private latestReport: ISimulationReport | null = null;

  public constructor(deps: IAppDependencies) {
    this.deps = deps;

    const cover = document.getElementById('cover-screen');
    const badge = document.getElementById('cover-endings-badge');
    if (!cover || !badge) {
      throw new Error('AppController: elementele ecranului de start lipsesc.');
    }
    this.coverScreen = cover;
    this.coverEndingsBadge = badge;
  }

  public async initialize(): Promise<void> {
    this.preloadScenes();
    this.bindCoverControls();
    this.bindViews();
    this.subscribeEvents();

    this.deps.stageView.setShowCbtTags(this.deps.storage.getShowCbtTags());
    this.updateCoverCounter();
    this.showCover();

    await this.deps.pwaService.init();
  }

  private preloadScenes(): void {
    for (const src of Object.values(SCENE_ASSETS)) {
      const img = new Image();
      img.src = src;
    }
  }

  private showCover(): void {
    this.coverScreen.classList.add('active');
    this.coverScreen.removeAttribute('aria-hidden');
    this.deps.stageView.hide();
    this.deps.endingView.hide();
  }

  private startStory(): void {
    this.latestReport = null;
    this.coverScreen.classList.remove('active');
    this.coverScreen.setAttribute('aria-hidden', 'true');
    this.deps.endingView.hide();
    this.deps.stageView.show();
    this.deps.engine.start();
  }

  private openEndingReport(): void {
    const report = this.latestReport ?? this.deps.engine.buildReport();
    if (!report) return;

    const discovered = this.deps.storage.getDiscoveredEndings();
    this.deps.endingView.render(report, discovered.length, this.deps.engine.totalEndingsCount);
    this.deps.endingView.show();
  }

  private updateCoverCounter(): void {
    const count = this.deps.storage.getDiscoveredEndings().length;
    this.coverEndingsBadge.textContent = `Finaluri explorate: ${count} / ${this.deps.engine.totalEndingsCount}`;
  }

  private bindCoverControls(): void {
    const startBtn = document.getElementById('cover-start-btn');
    startBtn?.addEventListener('click', () => this.startStory());

    const installBtn = document.getElementById('pwa-install-btn');
    installBtn?.addEventListener('click', () => {
      void this.deps.pwaService.promptInstall();
    });
  }

  private bindViews(): void {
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

  private subscribeEvents(): void {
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
