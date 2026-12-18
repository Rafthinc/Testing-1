/**
 * @fileoverview Ecranul activ de quiz: afișează întrebarea, opțiunile,
 * progresul, cronometrul, suportul de tastatură (1-4, Enter) și feedback-ul clinic CBT.
 */

import { ScreenType } from '../enums/QuizEnums.js';
import { BaseScreen } from './BaseScreen.js';

const OPTION_LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];

export class QuizScreen extends BaseScreen {
  /** @type {HTMLElement} */
  #categoryBadge;
  /** @type {HTMLElement} */
  #difficultyBadge;
  /** @type {HTMLElement} */
  #progressText;
  /** @type {HTMLElement} */
  #scoreBadge;
  /** @type {HTMLElement} */
  #timerElement;
  /** @type {HTMLElement} */
  #progressFill;
  /** @type {HTMLElement} */
  #questionText;
  /** @type {HTMLElement} */
  #optionsContainer;
  /** @type {HTMLElement} */
  #feedbackPanel;
  /** @type {HTMLElement} */
  #feedbackTitle;
  /** @type {HTMLElement} */
  #feedbackExplanation;
  /** @type {HTMLElement} */
  #feedbackReference;
  /** @type {HTMLButtonElement} */
  #nextBtn;
  /** @type {HTMLButtonElement} */
  #quitBtn;

  /** @type {((selectedIndex: number) => void) | null} */
  #onSelectAnswer = null;
  /** @type {(() => void) | null} */
  #onNext = null;
  /** @type {(() => void) | null} */
  #onQuit = null;

  /** @type {(event: KeyboardEvent) => void} */
  #boundKeyHandler;

  constructor() {
    super(ScreenType.QUIZ);

    this.#categoryBadge = this.query('#quiz-category-badge');
    this.#difficultyBadge = this.query('#quiz-difficulty-badge');
    this.#progressText = this.query('#quiz-progress-text');
    this.#scoreBadge = this.query('#quiz-score-badge');
    this.#timerElement = this.query('#quiz-timer');
    this.#progressFill = this.query('#quiz-progress-fill');
    this.#questionText = this.query('#question-text');
    this.#optionsContainer = this.query('#options-container');
    this.#feedbackPanel = this.query('#feedback-panel');
    this.#feedbackTitle = this.query('#feedback-title');
    this.#feedbackExplanation = this.query('#feedback-explanation');
    this.#feedbackReference = this.query('#feedback-reference');
    this.#nextBtn = this.query('#next-btn');
    this.#quitBtn = this.query('#quit-quiz-btn');

    this.#boundKeyHandler = (event) => this.#handleKeyDown(event);
    this.#bindEvents();
  }

  /**
   * @param {Object} handlers
   * @param {(selectedIndex: number) => void} handlers.onSelectAnswer
   * @param {() => void} handlers.onNext
   * @param {() => void} handlers.onQuit
   */
  bindHandlers({ onSelectAnswer, onNext, onQuit }) {
    this.#onSelectAnswer = onSelectAnswer;
    this.#onNext = onNext;
    this.#onQuit = onQuit;
  }

  onShow() {
    window.addEventListener('keydown', this.#boundKeyHandler);
  }

  onHide() {
    window.removeEventListener('keydown', this.#boundKeyHandler);
  }

  /**
   * Redă întrebarea curentă și resetează panoul de feedback.
   * @param {Object} snapshot
   */
  render(snapshot) {
    const { question, currentIndex, totalQuestions, score, elapsedSeconds, progressPercentage } = snapshot;
    if (!question) return;

    this.#categoryBadge.textContent = question.categoryLabel;
    this.#difficultyBadge.textContent = question.difficultyLabel;
    this.#difficultyBadge.dataset.level = question.difficulty.toLowerCase();

    this.#progressText.textContent = `Întrebarea ${currentIndex + 1} din ${totalQuestions}`;
    this.#scoreBadge.textContent = `Scor: ${score}`;
    this.updateTimer(elapsedSeconds);
    this.#progressFill.style.width = `${progressPercentage}%`;

    this.#questionText.textContent = question.prompt;
    this.#renderOptions(question.options);

    this.#feedbackPanel.hidden = true;
    this.#feedbackPanel.classList.remove('is-correct', 'is-incorrect');
    this.#nextBtn.hidden = true;
    this.#nextBtn.disabled = true;
  }

  /**
   * Afișează rezultatul răspunsului curent și explicația CBT.
   * @param {import('../models/AnswerRecord.js').AnswerRecord} record
   * @param {Object} snapshot
   */
  showAnswerFeedback(record, snapshot) {
    const buttons = this.#optionsContainer.querySelectorAll('.option-btn');
    buttons.forEach((btn, index) => {
      const buttonEl = /** @type {HTMLButtonElement} */ (btn);
      buttonEl.disabled = true;

      if (index === record.question.correctIndex) {
        buttonEl.classList.add('is-correct');
      } else if (index === record.selectedIndex && !record.isCorrect) {
        buttonEl.classList.add('is-incorrect');
      }
    });

    this.#scoreBadge.textContent = `Scor: ${snapshot.score}`;
    this.#progressFill.style.width = `${snapshot.progressPercentage}%`;

    this.#feedbackPanel.hidden = false;
    this.#feedbackPanel.classList.toggle('is-correct', record.isCorrect);
    this.#feedbackPanel.classList.toggle('is-incorrect', !record.isCorrect);

    this.#feedbackTitle.textContent = record.isCorrect
      ? 'Răspuns corect!'
      : 'Răspuns incorect — iată explicația clinică:';
    this.#feedbackExplanation.textContent = record.question.explanation;

    if (record.question.reference) {
      this.#feedbackReference.textContent = `Sursă: ${record.question.reference}`;
      this.#feedbackReference.hidden = false;
    } else {
      this.#feedbackReference.hidden = true;
    }

    this.#nextBtn.textContent = snapshot.hasNextQuestion ? 'Întrebarea următoare →' : 'Vezi rezultatele →';
    this.#nextBtn.hidden = false;
    this.#nextBtn.disabled = false;
    this.#nextBtn.focus();
  }

  /**
   * Actualizează cronometrul fără a re-randa tot ecranul.
   * @param {number} elapsedSeconds
   */
  updateTimer(elapsedSeconds) {
    this.#timerElement.textContent = this.formatDuration(elapsedSeconds);
  }

  /**
   * @param {readonly string[]} options
   */
  #renderOptions(options) {
    this.#optionsContainer.replaceChildren();

    options.forEach((optionText, index) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'option-btn';
      btn.dataset.index = String(index);

      const keyBadge = document.createElement('span');
      keyBadge.className = 'option-letter';
      keyBadge.textContent = OPTION_LETTERS[index] ?? String(index + 1);

      const label = document.createElement('span');
      label.className = 'option-text';
      label.textContent = optionText;

      btn.append(keyBadge, label);
      btn.addEventListener('click', () => {
        if (this.#onSelectAnswer) {
          this.#onSelectAnswer(index);
        }
      });

      this.#optionsContainer.appendChild(btn);
    });
  }

  #bindEvents() {
    this.#nextBtn.addEventListener('click', () => {
      if (this.#onNext) this.#onNext();
    });

    this.#quitBtn.addEventListener('click', () => {
      if (this.#onQuit) this.#onQuit();
    });
  }

  /**
   * Navigare rapidă din tastatură: tastele `1-4` aleg opțiunea, `Enter` trece mai departe.
   * @param {KeyboardEvent} event
   */
  #handleKeyDown(event) {
    if (!this.isVisible) return;

    const num = Number(event.key);
    if (num >= 1 && num <= 4) {
      const btn = /** @type {HTMLButtonElement | null} */ (
        this.#optionsContainer.querySelector(`.option-btn[data-index="${num - 1}"]`)
      );
      if (btn && !btn.disabled) {
        btn.click();
      }
      return;
    }

    if (event.key === 'Enter' && !this.#nextBtn.hidden && !this.#nextBtn.disabled) {
      event.preventDefault();
      this.#nextBtn.click();
    }
  }
}
