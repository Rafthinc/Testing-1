/**
 * @fileoverview Value Object imutabil (similar cu `record` din C# 9+)
 * ce reține răspunsul utilizatorului la o întrebare.
 */

import { Question } from './Question.js';

export class AnswerRecord {
  /** @type {Question} */
  #question;
  /** @type {number} */
  #selectedIndex;
  /** @type {boolean} */
  #isCorrect;
  /** @type {number} */
  #timeSpentSeconds;

  /**
   * @param {Question} question
   * @param {number} selectedIndex
   * @param {number} timeSpentSeconds
   */
  constructor(question, selectedIndex, timeSpentSeconds = 0) {
    if (!(question instanceof Question)) {
      throw new TypeError('AnswerRecord: "question" trebuie să fie o instanță de Question.');
    }

    this.#question = question;
    this.#selectedIndex = selectedIndex;
    this.#isCorrect = question.isCorrectAnswer(selectedIndex);
    this.#timeSpentSeconds = Math.max(0, Math.round(timeSpentSeconds));

    Object.freeze(this);
  }

  /** @returns {Question} */
  get question() {
    return this.#question;
  }

  /** @returns {number} */
  get selectedIndex() {
    return this.#selectedIndex;
  }

  /** @returns {string} */
  get selectedOptionText() {
    return this.#question.options[this.#selectedIndex] ?? 'Fără răspuns';
  }

  /** @returns {boolean} */
  get isCorrect() {
    return this.#isCorrect;
  }

  /** @returns {number} */
  get timeSpentSeconds() {
    return this.#timeSpentSeconds;
  }
}
