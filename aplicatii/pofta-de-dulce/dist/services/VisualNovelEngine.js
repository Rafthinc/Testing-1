// Compiled from src/services/VisualNovelEngine.ts
import { CravingMetrics } from '../models/CravingMetrics.js';

export class VisualNovelEngine {
  story;
  eventBus;
  currentBeatId = '';
  metrics = new CravingMetrics();
  decisions = [];
  reframes = [];
  undoStack = [];

  constructor(story, eventBus) {
    this.story = story;
    this.eventBus = eventBus;
  }

  get currentBeat() {
    return this.story.getBeatById(this.currentBeatId);
  }

  get canStepBack() {
    return this.undoStack.length > 0;
  }

  get totalEndingsCount() {
    return this.story.totalEndingsCount;
  }

  start() {
    this.currentBeatId = this.story.startBeatId;
    this.metrics = new CravingMetrics(82, 25, 35);
    this.decisions = [];
    this.reframes = [];
    this.undoStack = [];

    const snap = this.createSnapshot();
    this.eventBus.emit('story:started', snap);
    this.eventBus.emit('story:beatChanged', snap);
  }

  advanceLinear() {
    const beat = this.currentBeat;
    if (!beat.isLinear || !beat.nextBeatId) return false;

    this.pushHistory();
    this.currentBeatId = beat.nextBeatId;
    this.notifyState();
    return true;
  }

  selectChoice(choiceId) {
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

  stepBack() {
    const prev = this.undoStack.pop();
    if (!prev) return false;

    this.currentBeatId = prev.beatId;
    this.metrics = prev.metrics;
    this.decisions = [...prev.decisions];
    this.reframes = [...prev.reframes];

    this.eventBus.emit('story:beatChanged', this.createSnapshot());
    return true;
  }

  buildReport() {
    const ending = this.currentBeat.ending;
    if (!ending) return null;

    return Object.freeze({
      ending,
      metrics: this.metrics.toSnapshot(),
      decisions: Object.freeze([...this.decisions]),
      reframes: Object.freeze([...this.reframes]),
    });
  }

  pushHistory() {
    this.undoStack.push({
      beatId: this.currentBeatId,
      metrics: this.metrics,
      decisions: [...this.decisions],
      reframes: [...this.reframes],
    });
  }

  notifyState() {
    const snapshot = this.createSnapshot();
    this.eventBus.emit('story:beatChanged', snapshot);

    const report = this.buildReport();
    if (report) {
      this.eventBus.emit('story:ended', report);
    }
  }

  createSnapshot() {
    return Object.freeze({
      beat: this.currentBeat,
      metrics: this.metrics.toSnapshot(),
      canStepBack: this.canStepBack,
      stepNumber: this.undoStack.length + 1,
      reframesCount: this.reframes.length,
    });
  }
}
