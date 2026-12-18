/**
 * @fileoverview Ecranul de rezultate finale:
 * scor grafic (SVG ring), analiză pe categorii CBT și revizuirea răspunsurilor cu explicații.
 */

import { ScreenType } from '../enums/QuizEnums.js';
import { BaseScreen } from './BaseScreen.js';

const RING_CIRCUMFERENCE = 2 * Math.PI * 54; // r = 54 din SVG

export class ResultScreen extends BaseScreen {
  /** @type {SVGCircleElement} */
  #ringProgress;
  /** @type {HTMLElement} */
  #percentageText;
  /** @type {HTMLElement} */
  #fractionText;
  /** @type {HTMLElement} */
  #resultTitle;
  /** @type {HTMLElement} */
  #resultMessage;
  /** @type {HTMLElement} */
  #resultTime;
  /** @type {HTMLElement} */
  #resultCorrect;
  /** @type {HTMLElement} */
  #resultIncorrect;
  /** @type {HTMLElement} */
  #breakdownList;
  /** @type {HTMLButtonElement} */
  #filterAllBtn;
  /** @type {HTMLButtonElement} */
  #filterWrongBtn;
  /** @type {HTMLElement} */
  #reviewList;
  /** @type {HTMLButtonElement} */
  #retryBtn;
  /** @type {HTMLButtonElement} */
  #homeBtn;

  /** @type {import('../models/QuizResult.js').QuizResult | null} */
  #lastResult = null;
  /** @type {'all' | 'wrong'} */
  #reviewFilter = 'all';

  /** @type {(() => void) | null} */
  #onRetry = null;
  /** @type {(() => void) | null} */
  #onGoHome = null;

  constructor() {
    super(ScreenType.RESULT);

    this.#ringProgress = /** @type {any} */ (this.query('#score-ring-progress'));
    this.#percentageText = this.query('#result-percentage');
    this.#fractionText = this.query('#result-fraction');
    this.#resultTitle = this.query('#result-title');
    this.#resultMessage = this.query('#result-message');
    this.#resultTime = this.query('#result-time');
    this.#resultCorrect = this.query('#result-correct');
    this.#resultIncorrect = this.query('#result-incorrect');
    this.#breakdownList = this.query('#category-breakdown-list');
    this.#filterAllBtn = this.query('#review-filter-all');
    this.#filterWrongBtn = this.query('#review-filter-wrong');
    this.#reviewList = this.query('#review-list');
    this.#retryBtn = this.query('#retry-btn');
    this.#homeBtn = this.query('#home-btn');

    this.#ringProgress.style.strokeDasharray = `${RING_CIRCUMFERENCE}`;
    this.#bindEvents();
  }

  /**
   * @param {Object} handlers
   * @param {() => void} handlers.onRetry
   * @param {() => void} handlers.onGoHome
   */
  bindHandlers({ onRetry, onGoHome }) {
    this.#onRetry = onRetry;
    this.#onGoHome = onGoHome;
  }

  /**
   * @param {import('../models/QuizResult.js').QuizResult} result
   */
  render(result) {
    this.#lastResult = result;
    this.#reviewFilter = 'all';
    this.#updateFilterButtons();

    const feedback = result.performanceFeedback;
    this.#resultTitle.textContent = feedback.title;
    this.#resultMessage.textContent = feedback.message;

    this.#percentageText.textContent = `${result.percentage}%`;
    this.#fractionText.textContent = `${result.correctCount} / ${result.totalQuestions}`;
    this.#resultTime.textContent = this.formatDuration(result.totalDurationSeconds);
    this.#resultCorrect.textContent = String(result.correctCount);
    this.#resultIncorrect.textContent = String(result.incorrectCount);

    // Animație cerc SVG
    const offset = RING_CIRCUMFERENCE * (1 - result.percentage / 100);
    this.#ringProgress.style.strokeDashoffset = String(RING_CIRCUMFERENCE);
    window.requestAnimationFrame(() => {
      this.#ringProgress.style.strokeDashoffset = String(offset);
    });

    this.#renderCategoryBreakdown(result.getCategoryBreakdown());
    this.#renderReviewList();
  }

  /**
   * @param {import('../models/QuizResult.js').CategoryBreakdownItem[]} items
   */
  #renderCategoryBreakdown(items) {
    this.#breakdownList.replaceChildren();

    for (const item of items) {
      const row = document.createElement('div');
      row.className = 'breakdown-row';

      const header = document.createElement('div');
      header.className = 'breakdown-header';

      const label = document.createElement('span');
      label.textContent = item.label;

      const value = document.createElement('span');
      value.className = 'breakdown-value';
      value.textContent = `${item.correct}/${item.total} (${item.percentage}%)`;

      header.append(label, value);

      const track = document.createElement('div');
      track.className = 'breakdown-track';

      const bar = document.createElement('div');
      bar.className = 'breakdown-bar';
      bar.style.width = `${item.percentage}%`;
      track.appendChild(bar);

      row.append(header, track);
      this.#breakdownList.appendChild(row);
    }
  }

  #renderReviewList() {
    if (!this.#lastResult) return;

    this.#reviewList.replaceChildren();
    const records =
      this.#reviewFilter === 'wrong'
        ? this.#lastResult.answers.filter((a) => !a.isCorrect)
        : this.#lastResult.answers;

    if (records.length === 0) {
      const empty = document.createElement('p');
      empty.className = 'review-empty';
      empty.textContent = 'Felicitări! Nu ai niciun răspuns greșit în această sesiune.';
      this.#reviewList.appendChild(empty);
      return;
    }

    records.forEach((record, idx) => {
      const card = document.createElement('article');
      card.className = `review-card ${record.isCorrect ? 'is-correct' : 'is-incorrect'}`;

      const top = document.createElement('div');
      top.className = 'review-card-top';

      const badge = document.createElement('span');
      badge.className = 'review-status';
      badge.textContent = record.isCorrect ? 'Corect' : 'Incorect';

      const cat = document.createElement('span');
      cat.className = 'review-category';
      cat.textContent = record.question.categoryLabel;

      top.append(badge, cat);

      const prompt = document.createElement('h4');
      prompt.className = 'review-prompt';
      prompt.textContent = `${idx + 1}. ${record.question.prompt}`;

      const userAns = document.createElement('p');
      userAns.className = 'review-answer';
      userAns.textContent = `Răspunsul tău: ${record.selectedOptionText}`;

      card.append(top, prompt, userAns);

      if (!record.isCorrect) {
        const correctAns = document.createElement('p');
        correctAns.className = 'review-correct-answer';
        correctAns.textContent = `Răspuns corect: ${record.question.correctOptionText}`;
        card.appendChild(correctAns);
      }

      const explanation = document.createElement('p');
      explanation.className = 'review-explanation';
      explanation.textContent = record.question.explanation;
      card.appendChild(explanation);

      this.#reviewList.appendChild(card);
    });
  }

  #updateFilterButtons() {
    this.#filterAllBtn.classList.toggle('is-active', this.#reviewFilter === 'all');
    this.#filterWrongBtn.classList.toggle('is-active', this.#reviewFilter === 'wrong');
  }

  #bindEvents() {
    this.#filterAllBtn.addEventListener('click', () => {
      this.#reviewFilter = 'all';
      this.#updateFilterButtons();
      this.#renderReviewList();
    });

    this.#filterWrongBtn.addEventListener('click', () => {
      this.#reviewFilter = 'wrong';
      this.#updateFilterButtons();
      this.#renderReviewList();
    });

    this.#retryBtn.addEventListener('click', () => {
      if (this.#onRetry) this.#onRetry();
    });

    this.#homeBtn.addEventListener('click', () => {
      if (this.#onGoHome) this.#onGoHome();
    });
  }
}
