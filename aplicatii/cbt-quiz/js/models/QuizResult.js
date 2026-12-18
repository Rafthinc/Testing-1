/**
 * @fileoverview Agregat de rezultat pentru o sesiune completă de quiz CBT.
 * Conține statistici calculate (scor, acuratețe, distribuție pe categorii) și serializare JSON.
 */

import { CbtCategoryLabels } from '../enums/QuizEnums.js';
import { AnswerRecord } from './AnswerRecord.js';

/**
 * @typedef {Object} CategoryBreakdownItem
 * @property {string} category
 * @property {string} label
 * @property {number} correct
 * @property {number} total
 * @property {number} percentage
 */

/**
 * @typedef {Object} QuizHistoryEntry
 * @property {string} id
 * @property {string} completedAt
 * @property {number} correctCount
 * @property {number} totalQuestions
 * @property {number} percentage
 * @property {number} totalDurationSeconds
 * @property {string} categoryFilter
 * @property {string} difficultyFilter
 */

export class QuizResult {
  /** @type {string} */
  #id;
  /** @type {readonly AnswerRecord[]} */
  #answers;
  /** @type {number} */
  #totalDurationSeconds;
  /** @type {string} */
  #categoryFilter;
  /** @type {string} */
  #difficultyFilter;
  /** @type {Date} */
  #completedAt;

  /**
   * @param {Object} params
   * @param {AnswerRecord[]} params.answers
   * @param {number} params.totalDurationSeconds
   * @param {string} params.categoryFilter
   * @param {string} params.difficultyFilter
   * @param {Date} [params.completedAt]
   */
  constructor({ answers, totalDurationSeconds, categoryFilter, difficultyFilter, completedAt = new Date() }) {
    this.#id = `quiz-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    this.#answers = Object.freeze([...answers]);
    this.#totalDurationSeconds = Math.max(0, Math.round(totalDurationSeconds));
    this.#categoryFilter = categoryFilter;
    this.#difficultyFilter = difficultyFilter;
    this.#completedAt = completedAt;

    Object.freeze(this);
  }

  /** @returns {string} */
  get id() {
    return this.#id;
  }

  /** @returns {readonly AnswerRecord[]} */
  get answers() {
    return this.#answers;
  }

  /** @returns {number} */
  get totalQuestions() {
    return this.#answers.length;
  }

  /** @returns {number} */
  get correctCount() {
    return this.#answers.filter((a) => a.isCorrect).length;
  }

  /** @returns {number} */
  get incorrectCount() {
    return this.totalQuestions - this.correctCount;
  }

  /** @returns {number} */
  get percentage() {
    if (this.totalQuestions === 0) return 0;
    return Math.round((this.correctCount / this.totalQuestions) * 100);
  }

  /** @returns {number} */
  get totalDurationSeconds() {
    return this.#totalDurationSeconds;
  }

  /** @returns {string} */
  get categoryFilter() {
    return this.#categoryFilter;
  }

  /** @returns {string} */
  get difficultyFilter() {
    return this.#difficultyFilter;
  }

  /** @returns {Date} */
  get completedAt() {
    return this.#completedAt;
  }

  /**
   * Calificativ clinic/educațional bazat pe procentajul obținut.
   * @returns {{ title: string, message: string, tier: 'excellent' | 'good' | 'average' | 'needs-review' }}
   */
  get performanceFeedback() {
    const pct = this.percentage;
    if (pct >= 90) {
      return {
        title: 'Excelent — Nivel Clinician!',
        message: 'Stăpânești foarte bine conceptualizarea cognitivă, distorsiunile și intervențiile CBT.',
        tier: 'excellent',
      };
    }
    if (pct >= 70) {
      return {
        title: 'Foarte bine!',
        message: 'Ai o bază solidă în Terapia Cognitiv-Comportamentală. Revizuiește întrebările greșite pentru consolidare.',
        tier: 'good',
      };
    }
    if (pct >= 50) {
      return {
        title: 'Progres promițător',
        message: 'Cunoști conceptele de bază, dar mai este loc de aprofundare a tehnicilor și a modelului cognitiv.',
        tier: 'average',
      };
    }
    return {
      title: 'Bază de pornire',
      message: 'Folosește explicațiile clinice de mai jos ca ghid de studiu și reia testul pentru a fixa noțiunile.',
      tier: 'needs-review',
    };
  }

  /**
   * Calculează performanța defalcată pe fiecare categorie CBT întâlnită în sesiune.
   * Echivalent C# LINQ: `answers.GroupBy(a => a.Question.Category).Select(...)`
   * @returns {CategoryBreakdownItem[]}
   */
  getCategoryBreakdown() {
    /** @type {Map<string, { correct: number, total: number }>} */
    const map = new Map();

    for (const record of this.#answers) {
      const cat = record.question.category;
      const current = map.get(cat) ?? { correct: 0, total: 0 };
      current.total += 1;
      if (record.isCorrect) current.correct += 1;
      map.set(cat, current);
    }

    return Array.from(map.entries()).map(([category, stats]) => ({
      category,
      label: CbtCategoryLabels[category] ?? category,
      correct: stats.correct,
      total: stats.total,
      percentage: Math.round((stats.correct / stats.total) * 100),
    }));
  }

  /**
   * DTO ușor serializabil pentru persistența în LocalStorage.
   * @returns {QuizHistoryEntry}
   */
  toHistoryEntry() {
    return {
      id: this.#id,
      completedAt: this.#completedAt.toISOString(),
      correctCount: this.correctCount,
      totalQuestions: this.totalQuestions,
      percentage: this.percentage,
      totalDurationSeconds: this.#totalDurationSeconds,
      categoryFilter: this.#categoryFilter,
      difficultyFilter: this.#difficultyFilter,
    };
  }
}
