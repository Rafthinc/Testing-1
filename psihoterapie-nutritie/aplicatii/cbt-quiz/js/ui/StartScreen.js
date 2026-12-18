/**
 * @fileoverview Ecranul principal (Start / Configurare Quiz CBT + Istoric).
 * Moștenește `BaseScreen`.
 */

import {
  CbtCategory,
  CbtCategoryLabels,
  DifficultyLabels,
  DifficultyLevel,
  ScreenType,
} from '../enums/QuizEnums.js';
import { BaseScreen } from './BaseScreen.js';

export class StartScreen extends BaseScreen {
  /** @type {HTMLSelectElement} */
  #categorySelect;
  /** @type {HTMLSelectElement} */
  #difficultySelect;
  /** @type {HTMLSelectElement} */
  #countSelect;
  /** @type {HTMLElement} */
  #availableBadge;
  /** @type {HTMLButtonElement} */
  #startBtn;
  /** @type {HTMLElement} */
  #statTotalQuizzes;
  /** @type {HTMLElement} */
  #statBestScore;
  /** @type {HTMLElement} */
  #statAvgScore;
  /** @type {HTMLElement} */
  #historySection;
  /** @type {HTMLElement} */
  #historyList;
  /** @type {HTMLButtonElement} */
  #clearHistoryBtn;

  /** @type {((config: { category: string, difficulty: string, questionCount: number }) => void) | null} */
  #onStartCallback = null;
  /** @type {((criteria: { category: string, difficulty: string }) => number) | null} */
  #onCountQueryCallback = null;
  /** @type {(() => void) | null} */
  #onClearHistoryCallback = null;

  constructor() {
    super(ScreenType.START);

    this.#categorySelect = this.query('#category-select');
    this.#difficultySelect = this.query('#difficulty-select');
    this.#countSelect = this.query('#count-select');
    this.#availableBadge = this.query('#available-count-badge');
    this.#startBtn = this.query('#start-btn');
    this.#statTotalQuizzes = this.query('#stat-total-quizzes');
    this.#statBestScore = this.query('#stat-best-score');
    this.#statAvgScore = this.query('#stat-avg-score');
    this.#historySection = this.query('#history-section');
    this.#historyList = this.query('#history-list');
    this.#clearHistoryBtn = this.query('#clear-history-btn');

    this.#populateDropdowns();
    this.#bindEvents();
  }

  /**
   * Conectează acțiunile UI la controller (similar cu delegați / callbacks din C#).
   * @param {Object} handlers
   * @param {(config: { category: string, difficulty: string, questionCount: number }) => void} handlers.onStart
   * @param {(criteria: { category: string, difficulty: string }) => number} handlers.onCountQuery
   * @param {() => void} handlers.onClearHistory
   */
  bindHandlers({ onStart, onCountQuery, onClearHistory }) {
    this.#onStartCallback = onStart;
    this.#onCountQueryCallback = onCountQuery;
    this.#onClearHistoryCallback = onClearHistory;
    this.#refreshAvailableCount();
  }

  /**
   * Returnează configurația selectată curent de utilizator.
   * @returns {{ category: string, difficulty: string, questionCount: number }}
   */
  getSelectedConfig() {
    return {
      category: this.#categorySelect.value,
      difficulty: this.#difficultySelect.value,
      questionCount: Number(this.#countSelect.value),
    };
  }

  /**
   * Actualizează statisticile și istoricul pe ecranul de start.
   * @param {{ stats: import('../services/StorageService.js').UserStats, history: import('../models/QuizResult.js').QuizHistoryEntry[] }} viewModel
   */
  render({ stats, history }) {
    this.#statTotalQuizzes.textContent = String(stats.totalQuizzes);
    this.#statBestScore.textContent = stats.totalQuizzes > 0 ? `${stats.bestPercentage}%` : '—';
    this.#statAvgScore.textContent = stats.totalQuizzes > 0 ? `${stats.averagePercentage}%` : '—';

    this.#renderHistory(history);
    this.#refreshAvailableCount();
  }

  #populateDropdowns() {
    this.#categorySelect.replaceChildren();
    for (const key of Object.values(CbtCategory)) {
      const option = document.createElement('option');
      option.value = key;
      option.textContent = CbtCategoryLabels[key];
      this.#categorySelect.appendChild(option);
    }

    this.#difficultySelect.replaceChildren();
    for (const key of Object.values(DifficultyLevel)) {
      const option = document.createElement('option');
      option.value = key;
      option.textContent = DifficultyLabels[key];
      this.#difficultySelect.appendChild(option);
    }
  }

  #bindEvents() {
    const onFilterChange = () => this.#refreshAvailableCount();
    this.#categorySelect.addEventListener('change', onFilterChange);
    this.#difficultySelect.addEventListener('change', onFilterChange);
    this.#countSelect.addEventListener('change', onFilterChange);

    this.#startBtn.addEventListener('click', () => {
      if (this.#onStartCallback) {
        this.#onStartCallback(this.getSelectedConfig());
      }
    });

    this.#clearHistoryBtn.addEventListener('click', () => {
      if (this.#onClearHistoryCallback) {
        this.#onClearHistoryCallback();
      }
    });
  }

  #refreshAvailableCount() {
    if (!this.#onCountQueryCallback) return;

    const { category, difficulty, questionCount } = this.getSelectedConfig();
    const available = this.#onCountQueryCallback({ category, difficulty });
    const effective = questionCount > 0 ? Math.min(questionCount, available) : available;

    if (available === 0) {
      this.#availableBadge.textContent = 'Nu există întrebări pentru această combinație de filtre.';
      this.#availableBadge.classList.add('is-warning');
      this.#startBtn.disabled = true;
    } else {
      const plural = available === 1 ? 'întrebare disponibilă' : 'întrebări disponibile';
      this.#availableBadge.textContent = `${available} ${plural} • Sesiunea va include ${effective}`;
      this.#availableBadge.classList.remove('is-warning');
      this.#startBtn.disabled = false;
    }
  }

  /**
   * @param {import('../models/QuizResult.js').QuizHistoryEntry[]} history
   */
  #renderHistory(history) {
    if (!history || history.length === 0) {
      this.#historySection.hidden = true;
      return;
    }

    this.#historySection.hidden = false;
    this.#historyList.replaceChildren();

    const dateFormatter = new Intl.DateTimeFormat('ro-RO', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });

    for (const item of history.slice(0, 5)) {
      const li = document.createElement('li');
      li.className = 'history-item';

      const meta = document.createElement('div');
      meta.className = 'history-meta';

      const title = document.createElement('span');
      title.className = 'history-category';
      title.textContent = CbtCategoryLabels[item.categoryFilter] ?? 'Toate categoriile';

      const date = document.createElement('span');
      date.className = 'history-date';
      date.textContent = `${dateFormatter.format(new Date(item.completedAt))} • ${this.formatDuration(item.totalDurationSeconds)}`;

      meta.append(title, date);

      const scoreBadge = document.createElement('span');
      scoreBadge.className = `history-score ${item.percentage >= 70 ? 'is-good' : item.percentage >= 50 ? 'is-mid' : 'is-low'}`;
      scoreBadge.textContent = `${item.percentage}% (${item.correctCount}/${item.totalQuestions})`;

      li.append(meta, scoreBadge);
      this.#historyList.appendChild(li);
    }
  }
}
