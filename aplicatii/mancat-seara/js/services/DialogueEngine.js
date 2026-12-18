/**
 * @fileoverview Motorul narativ Visual Novel (State Machine pur OOP, fără dependență de DOM).
 * Suportă tranziții ramificate, indicatori clinici imutabili, deblocare protocol și Rollback (Undo).
 */

import { SimulatorEvent } from '../enums/SimulatorEnums.js';
import { MeterState } from '../models/MeterState.js';
import { SimulationSummary } from '../models/SimulationSummary.js';

/**
 * @typedef {Object} HistoryFrame
 * @property {string} nodeId
 * @property {MeterState} meters
 * @property {string[]} unlockedStepIds
 * @property {{ actLabel: string, choiceLabel: string, cbtTag: string }[]} decisionPath
 */

export class DialogueEngine {
  /** @type {import('../data/EveningEatingScenario.js').EveningEatingScenario} */
  #scenario;
  /** @type {import('./EventBus.js').EventBus} */
  #eventBus;

  /** @type {string} */
  #currentNodeId = '';
  /** @type {MeterState} */
  #meters = new MeterState();
  /** @type {Set<string>} */
  #unlockedStepIds = new Set();
  /** @type {{ actLabel: string, choiceLabel: string, cbtTag: string }[]} */
  #decisionPath = [];
  /** @type {HistoryFrame[]} */
  #undoStack = [];

  /**
   * @param {import('../data/EveningEatingScenario.js').EveningEatingScenario} scenario
   * @param {import('./EventBus.js').EventBus} eventBus
   */
  constructor(scenario, eventBus) {
    this.#scenario = scenario;
    this.#eventBus = eventBus;
  }

  /** @returns {import('../models/StoryNode.js').StoryNode} */
  get currentNode() {
    return this.#scenario.getNodeById(this.#currentNodeId);
  }

  /** @returns {MeterState} */
  get meters() {
    return this.#meters;
  }

  /** @returns {boolean} */
  get canStepBack() {
    return this.#undoStack.length > 0;
  }

  /** @returns {number} */
  get totalEndingsCount() {
    return this.#scenario.totalEndingsCount;
  }

  /**
   * Pornește sau repornește simularea de la nodul inițial.
   */
  start() {
    this.#currentNodeId = this.#scenario.startNodeId;
    this.#meters = new MeterState({ craving: 78, clarity: 30, balance: 40 });
    this.#unlockedStepIds.clear();
    this.#decisionPath = [];
    this.#undoStack = [];

    const snapshot = this.#buildSnapshot();
    this.#eventBus.emit(SimulatorEvent.SIMULATION_STARTED, snapshot);
    this.#eventBus.emit(SimulatorEvent.NODE_ENTERED, snapshot);
  }

  /**
   * Aplică decizia utilizatorului și avansează la nodul următor.
   * @param {string} choiceId
   */
  selectChoice(choiceId) {
    const node = this.currentNode;
    const choice = node.choices.find((c) => c.id === choiceId);
    if (!choice) {
      throw new Error(`DialogueEngine: opțiunea "${choiceId}" nu aparține nodului "${node.id}".`);
    }

    // Salvăm starea curentă în stiva de Rollback (similar cu Ren'Py)
    this.#undoStack.push({
      nodeId: this.#currentNodeId,
      meters: this.#meters,
      unlockedStepIds: Array.from(this.#unlockedStepIds),
      decisionPath: [...this.#decisionPath],
    });

    this.#meters = this.#meters.applyDelta(choice.delta);

    if (choice.unlockStepId) {
      this.#unlockedStepIds.add(choice.unlockStepId);
    }

    this.#decisionPath.push({
      actLabel: node.actLabel,
      choiceLabel: choice.label,
      cbtTag: choice.cbtTag,
    });

    this.#currentNodeId = choice.nextNodeId;

    const snapshot = this.#buildSnapshot(choice);
    this.#eventBus.emit(SimulatorEvent.CHOICE_SELECTED, { choice, snapshot });
    this.#eventBus.emit(SimulatorEvent.NODE_ENTERED, snapshot);

    if (this.currentNode.isEnding) {
      const summary = this.buildSummary();
      this.#eventBus.emit(SimulatorEvent.SIMULATION_ENDED, summary);
    }
  }

  /**
   * Revine la pasul anterior (Rollback).
   * @returns {boolean}
   */
  stepBack() {
    const previous = this.#undoStack.pop();
    if (!previous) return false;

    this.#currentNodeId = previous.nodeId;
    this.#meters = previous.meters;
    this.#unlockedStepIds = new Set(previous.unlockedStepIds);
    this.#decisionPath = previous.decisionPath;

    const snapshot = this.#buildSnapshot();
    this.#eventBus.emit(SimulatorEvent.STEP_UNDONE, snapshot);
    this.#eventBus.emit(SimulatorEvent.NODE_ENTERED, snapshot);
    return true;
  }

  /**
   * Construiește raportul final structurat al simulării curente.
   * @returns {SimulationSummary}
   */
  buildSummary() {
    const steps = Array.from(this.#unlockedStepIds)
      .map((id) => this.#scenario.getProtocolStep(id))
      .filter((s) => s !== null);

    return new SimulationSummary({
      endingNode: this.currentNode,
      finalMeters: this.#meters,
      decisionPath: this.#decisionPath,
      unlockedSteps: steps,
    });
  }

  /**
   * @param {import('../models/Choice.js').Choice | null} [lastChoice=null]
   */
  #buildSnapshot(lastChoice = null) {
    const unlockedSteps = Array.from(this.#unlockedStepIds)
      .map((id) => this.#scenario.getProtocolStep(id))
      .filter((s) => s !== null);

    return Object.freeze({
      node: this.currentNode,
      meters: this.#meters,
      canStepBack: this.canStepBack,
      stepNumber: this.#decisionPath.length + 1,
      unlockedSteps,
      allStepsCount: this.#scenario.getAllProtocolSteps().length,
      lastChoice,
    });
  }
}
