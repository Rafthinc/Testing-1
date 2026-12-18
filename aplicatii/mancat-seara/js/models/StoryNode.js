/**
 * @fileoverview Model imutabil pentru un nod narativ (scenă) din simulatorul CBT.
 */

import { BackdropMood, SpeakerType } from '../enums/SimulatorEnums.js';
import { Choice } from './Choice.js';

/**
 * @typedef {Object} EndingMeta
 * @property {string} type
 * @property {string} badge
 * @property {string} title
 * @property {string} summary
 * @property {string} keyTakeaway
 * @property {'positive' | 'growth' | 'insight'} tone
 */

/**
 * @typedef {Object} StoryNodeDTO
 * @property {string} id
 * @property {string} actLabel
 * @property {string} timeLabel
 * @property {string} speaker
 * @property {string} mood
 * @property {string} dialogue
 * @property {string} [clinicalNote]
 * @property {import('./Choice.js').ChoiceDTO[]} [choices]
 * @property {EndingMeta | null} [ending]
 */

export class StoryNode {
  /** @type {string} */
  #id;
  /** @type {string} */
  #actLabel;
  /** @type {string} */
  #timeLabel;
  /** @type {string} */
  #speaker;
  /** @type {string} */
  #mood;
  /** @type {string} */
  #dialogue;
  /** @type {string} */
  #clinicalNote;
  /** @type {readonly Choice[]} */
  #choices;
  /** @type {Readonly<EndingMeta> | null} */
  #ending;

  /**
   * @param {StoryNodeDTO} dto
   */
  constructor({
    id,
    actLabel,
    timeLabel,
    speaker,
    mood,
    dialogue,
    clinicalNote = '',
    choices = [],
    ending = null,
  }) {
    if (!id || !dialogue) {
      throw new Error(`StoryNode invalid: "${id}".`);
    }
    if (!Object.values(SpeakerType).includes(speaker)) {
      throw new Error(`StoryNode (${id}): speaker invalid "${speaker}".`);
    }
    if (!Object.values(BackdropMood).includes(mood)) {
      throw new Error(`StoryNode (${id}): mood invalid "${mood}".`);
    }

    this.#id = id;
    this.#actLabel = actLabel;
    this.#timeLabel = timeLabel;
    this.#speaker = speaker;
    this.#mood = mood;
    this.#dialogue = dialogue.trim();
    this.#clinicalNote = clinicalNote.trim();
    this.#choices = Object.freeze(choices.map((c) => new Choice(c)));
    this.#ending = ending ? Object.freeze({ ...ending }) : null;

    Object.freeze(this);
  }

  /** @returns {string} */
  get id() {
    return this.#id;
  }

  /** @returns {string} */
  get actLabel() {
    return this.#actLabel;
  }

  /** @returns {string} */
  get timeLabel() {
    return this.#timeLabel;
  }

  /** @returns {string} */
  get speaker() {
    return this.#speaker;
  }

  /** @returns {string} */
  get mood() {
    return this.#mood;
  }

  /** @returns {string} */
  get dialogue() {
    return this.#dialogue;
  }

  /** @returns {string} */
  get clinicalNote() {
    return this.#clinicalNote;
  }

  /** @returns {readonly Choice[]} */
  get choices() {
    return this.#choices;
  }

  /** @returns {Readonly<EndingMeta> | null} */
  get ending() {
    return this.#ending;
  }

  /** @returns {boolean} */
  get isEnding() {
    return this.#ending !== null;
  }
}
