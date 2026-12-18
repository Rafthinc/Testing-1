/**
 * @fileoverview Serviciu de persistență locală (LocalStorage) cu protecție la erori.
 * Echivalent C#: `public class LocalStorageService : IStorageService`
 */

/**
 * @typedef {Object} UserStats
 * @property {number} totalQuizzes
 * @property {number} bestPercentage
 * @property {number} averagePercentage
 * @property {number} totalQuestionsAnswered
 */

export class StorageService {
  /** @type {string} */
  #prefix;
  /** @type {number} */
  #maxHistoryEntries;

  /**
   * @param {string} [prefix='cbt_quiz_']
   * @param {number} [maxHistoryEntries=15]
   */
  constructor(prefix = 'cbt_quiz_', maxHistoryEntries = 15) {
    this.#prefix = prefix;
    this.#maxHistoryEntries = maxHistoryEntries;
  }

  /**
   * @param {string} key
   * @returns {string}
   */
  #getKey(key) {
    return `${this.#prefix}${key}`;
  }

  /**
   * @template T
   * @param {string} key
   * @param {T} fallback
   * @returns {T}
   */
  #read(key, fallback) {
    try {
      const raw = window.localStorage.getItem(this.#getKey(key));
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  /**
   * @param {string} key
   * @param {any} value
   */
  #write(key, value) {
    try {
      window.localStorage.setItem(this.#getKey(key), JSON.stringify(value));
    } catch (error) {
      console.warn('[StorageService] Nu s-a putut salva în LocalStorage:', error);
    }
  }

  /**
   * Returnează istoricul sesiunilor finalizate, cel mai recent primul.
   * @returns {import('../models/QuizResult.js').QuizHistoryEntry[]}
   */
  getHistory() {
    const history = this.#read('history', []);
    return Array.isArray(history) ? history : [];
  }

  /**
   * Salvează un rezultat nou în istoric.
   * @param {import('../models/QuizResult.js').QuizResult} quizResult
   */
  saveQuizResult(quizResult) {
    const history = this.getHistory();
    history.unshift(quizResult.toHistoryEntry());
    const trimmed = history.slice(0, this.#maxHistoryEntries);
    this.#write('history', trimmed);
  }

  /**
   * Șterge istoricul salvat.
   */
  clearHistory() {
    this.#write('history', []);
  }

  /**
   * Calculează statistici agregate din istoric.
   * @returns {UserStats}
   */
  getStats() {
    const history = this.getHistory();
    if (history.length === 0) {
      return {
        totalQuizzes: 0,
        bestPercentage: 0,
        averagePercentage: 0,
        totalQuestionsAnswered: 0,
      };
    }

    let bestPercentage = 0;
    let sumPercentage = 0;
    let totalQuestionsAnswered = 0;

    for (const entry of history) {
      if (entry.percentage > bestPercentage) {
        bestPercentage = entry.percentage;
      }
      sumPercentage += entry.percentage;
      totalQuestionsAnswered += entry.totalQuestions;
    }

    return {
      totalQuizzes: history.length,
      bestPercentage,
      averagePercentage: Math.round(sumPercentage / history.length),
      totalQuestionsAnswered,
    };
  }

  /**
   * Citește tema salvată (`light` sau `dark`).
   * @returns {'light' | 'dark'}
   */
  getTheme() {
    const saved = this.#read('theme', null);
    if (saved === 'light' || saved === 'dark') {
      return saved;
    }
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }

  /**
   * Salvează tema preferată.
   * @param {'light' | 'dark'} theme
   */
  saveTheme(theme) {
    this.#write('theme', theme);
  }
}
