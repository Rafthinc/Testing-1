/**
 * Motorul Visual Novel în TypeScript (State Machine fără dependențe DOM).
 * Suportă cadre lineare (tap-to-advance), alegeri ramificate, Rollback (Înapoi) și Jurnal CBT.
 */

import { ArrivingHomeSweetsStory } from '../data/ArrivingHomeSweetsStory.js';
import {
  IDecisionLogItem,
  IEngineSnapshot,
  ISimulationReport,
  IStoryEventMap,
  IThoughtReframe,
} from '../interfaces/StoryTypes.js';
import { CravingMetrics } from '../models/CravingMetrics.js';
import { StoryBeat } from '../models/StoryBeat.js';
import { EventBus } from './EventBus.js';

interface IHistoryState {
  readonly beatId: string;
  readonly metrics: CravingMetrics;
  readonly decisions: readonly IDecisionLogItem[];
  readonly reframes: readonly IThoughtReframe[];
}

export class VisualNovelEngine {
  private readonly story: ArrivingHomeSweetsStory;
  private readonly eventBus: EventBus<IStoryEventMap>;

  private currentBeatId = '';
  private metrics: CravingMetrics = new CravingMetrics();
  private decisions: IDecisionLogItem[] = [];
  private reframes: IThoughtReframe[] = [];
  private undoStack: IHistoryState[] = [];

  public constructor(story: ArrivingHomeSweetsStory, eventBus: EventBus<IStoryEventMap>) {
    this.story = story;
    this.eventBus = eventBus;
  }

  public get currentBeat(): StoryBeat {
    return this.story.getBeatById(this.currentBeatId);
  }

  public get canStepBack(): boolean {
    return this.undoStack.length > 0;
  }

  public get totalEndingsCount(): number {
    return this.story.totalEndingsCount;
  }

  public start(): void {
    this.currentBeatId = this.story.startBeatId;
    this.metrics = new CravingMetrics(82, 25, 35);
    this.decisions = [];
    this.reframes = [];
    this.undoStack = [];

    const snap = this.createSnapshot();
    this.eventBus.emit('story:started', snap);
    this.eventBus.emit('story:beatChanged', snap);
  }

  /**
   * Avansează pe un cadru linear (tap pe caseta de dialog, exact ca în Ren'Py).
   */
  public advanceLinear(): boolean {
    const beat = this.currentBeat;
    if (!beat.isLinear || !beat.nextBeatId) {
      return false;
    }

    this.pushHistory();
    this.currentBeatId = beat.nextBeatId;
    this.notifyState();
    return true;
  }

  /**
   * Selectează o opțiune de decizie și aplică efectele asupra indicatorilor + Jurnalul CBT.
   */
  public selectChoice(choiceId: string): void {
    const beat = this.currentBeat;
    const choice = beat.choices?.find((c) => c.id === choiceId);
    if (!choice) {
      throw new Error(`VisualNovelEngine: opțiunea "${choiceId}" nu aparține cadrului "${beat.id}".`);
    }

    this.pushHistory();
    this.metrics = this.metrics.apply(choice.delta);

    this.decisions.push({
      chapter: beat.chapter,
      text: choice.text,
      cbtLabel: choice.cbtLabel ?? '',
    });

    if (choice.thoughtRecordEntry) {
      this.reframes.push(choice.thoughtRecordEntry);
    }

    this.currentBeatId = choice.nextBeatId;
    this.notifyState();
  }

  /**
   * Revine la cadrul anterior (Rollback).
   */
  public stepBack(): boolean {
    const prev = this.undoStack.pop();
    if (!prev) return false;

    this.currentBeatId = prev.beatId;
    this.metrics = prev.metrics;
    this.decisions = [...prev.decisions];
    this.reframes = [...prev.reframes];

    this.eventBus.emit('story:beatChanged', this.createSnapshot());
    return true;
  }

  public buildReport(): ISimulationReport | null {
    const ending = this.currentBeat.ending;
    if (!ending) return null;

    return Object.freeze({
      ending,
      metrics: this.metrics.toSnapshot(),
      decisions: Object.freeze([...this.decisions]),
      reframes: Object.freeze([...this.reframes]),
    });
  }

  private pushHistory(): void {
    this.undoStack.push({
      beatId: this.currentBeatId,
      metrics: this.metrics,
      decisions: [...this.decisions],
      reframes: [...this.reframes],
    });
  }

  private notifyState(): void {
    const snapshot = this.createSnapshot();
    this.eventBus.emit('story:beatChanged', snapshot);

    const report = this.buildReport();
    if (report) {
      this.eventBus.emit('story:ended', report);
    }
  }

  private createSnapshot(): IEngineSnapshot {
    return Object.freeze({
      beat: this.currentBeat,
      metrics: this.metrics.toSnapshot(),
      canStepBack: this.canStepBack,
      stepNumber: this.undoStack.length + 1,
      reframesCount: this.reframes.length,
    });
  }
}
