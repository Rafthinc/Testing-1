/**
 * @fileoverview Model de domeniu imutabil pentru o întrebare CBT.
 * Folosește câmpuri private reale (`#field`), echivalent cu `private readonly` în C#.
 */

import { CbtCategory, CbtCategoryLabels, DifficultyLevel, DifficultyLabels } from '../enums/QuizEnums.js';

/**
 * @typedef {Object} QuestionDTO
 * @property {string} id
 * @property {string} category
 * @property {string} difficulty
 * @property {string} prompt
 * @property {string[]} options
 * @property {number} correctIndex
 * @property {string} explanation
 * @property {string} [reference]
 */

/**
 * Entitate de domeniu ce reprezintă o întrebare din quiz-ul CBT.
 */
export class Question {
  /** @type {string} */
  #id;
  /** @type {string} */
  #category;
  /** @type {string} */
  #difficulty;
  /** @type {string} */
  #prompt;
  /** @type {readonly string[]} */
  #options;
  /** @type {number} */
  #correctIndex;
  /** @type {string} */
  #explanation;
  /** @type {string} */
  #reference;

  /**
   * @param {QuestionDTO} dto
   */
  constructor({ id, category, difficulty, prompt, options, correctIndex, explanation, reference = '' }) {
    this.#validate({ id, category, difficulty, prompt, options, correctIndex, explanation });

    this.#id = id;
    this.#category = category;
    this.#difficulty = difficulty;
    this.#prompt = prompt.trim();
    this.#options = Object.freeze([...options]);
    this.#correctIndex = correctIndex;
    this.#explanation = explanation.trim();
    this.#reference = reference.trim();

    Object.freeze(this);
  }

  /**
   * Validare defensivă în constructor (Guard Clauses, similar cu `ArgumentException` în C#).
   * @param {QuestionDTO} data
   */
  #validate({ id, category, difficulty, prompt, options, correctIndex, explanation }) {
    if (!id || typeof id !== 'string') {
      throw new Error('Question: "id" trebuie să fie un string nevid.');
    }
    if (!Object.values(CbtCategory).includes(category) || category === CbtCategory.ALL) {
      throw new Error(`Question (${id}): categorie invalidă "${category}".`);
    }
    if (!Object.values(DifficultyLevel).includes(difficulty) || difficulty === DifficultyLevel.ALL) {
      throw new Error(`Question (${id}): dificultate invalidă "${difficulty}".`);
    }
    if (!prompt || typeof prompt !== 'string') {
      throw new Error(`Question (${id}): "prompt" este obligatoriu.`);
    }
    if (!Array.isArray(options) || options.length < 2) {
      throw new Error(`Question (${id}): trebuie să conțină cel puțin 2 opțiuni.`);
    }
    if (!Number.isInteger(correctIndex) || correctIndex < 0 || correctIndex >= options.length) {
      throw new Error(`Question (${id}): "correctIndex" este în afara limitelor.`);
    }
    if (!explanation || typeof explanation !== 'string') {
      throw new Error(`Question (${id}): "explanation" este obligatorie pentru feedback-ul CBT.`);
    }
  }

  /** @returns {string} */
  get id() {
    return this.#id;
  }

  /** @returns {string} */
  get category() {
    return this.#category;
  }

  /** @returns {string} */
  get categoryLabel() {
    return CbtCategoryLabels[this.#category] ?? this.#category;
  }

  /** @returns {string} */
  get difficulty() {
    return this.#difficulty;
  }

  /** @returns {string} */
  get difficultyLabel() {
    return DifficultyLabels[this.#difficulty] ?? this.#difficulty;
  }

  /** @returns {string} */
  get prompt() {
    return this.#prompt;
  }

  /** @returns {readonly string[]} */
  get options() {
    return this.#options;
  }

  /** @returns {number} */
  get correctIndex() {
    return this.#correctIndex;
  }

  /** @returns {string} */
  get correctOptionText() {
    return this.#options[this.#correctIndex];
  }

  /** @returns {string} */
  get explanation() {
    return this.#explanation;
  }

  /** @returns {string} */
  get reference() {
    return this.#reference;
  }

  /**
   * Verifică dacă indexul selectat corespunde răspunsului corect.
   * @param {number} selectedIndex
   * @returns {boolean}
   */
  isCorrectAnswer(selectedIndex) {
    return selectedIndex === this.#correctIndex;
  }
}
