/**
 * @fileoverview Motorul principal de domeniu al quiz-ului (Business Logic / State Machine).
 * Nu are nicio dependență de DOM — comunică exclusiv prin metode publice și `EventBus`.
 * Echivalent C#: `public class QuizEngine : IQuizEngine`
 */

import { CbtCategory, DifficultyLevel, QuizEvent } from '../enums/QuizEnums.js';
import { AnswerRecord } from '../models/AnswerRecord.js';
import { Question } from '../models/Question.js';
import { QuizResult } from '../models/QuizResult.js';

/**
 * @typedef {Object} QuizConfig
 * @property {string} [category]
 * @property {string} [difficulty]
 * @property {number} [questionCount]
 * @property {boolean} [shuffleOptions]
 */

export class QuizEngine {
  /** @type {import('../data/CbtQuestionRepository.js').CbtQuestionRepository} */
  #repository;
  /** @type {import('./EventBus.js').EventBus} */
  #eventBus;

  /** @type {Question[]} */
  #sessionQuestions = [];
  /** @type {AnswerRecord[]} */
  #answers = [];
  /** @type {number} */
  #currentIndex = 0;
  /** @type {boolean} */
  #isRunning = false;
  /** @type {boolean} */
  #currentQuestionAnswered = false;

  /** @type {string} */
  #activeCategory = CbtCategory.ALL;
  /** @type {string} */
  #activeDifficulty = DifficultyLevel.ALL;

  /** @type {number} */
  #elapsedSeconds = 0;
  /** @type {number} */
  #questionStartTimestamp = 0;
  /** @type {number | null} */
  #timerIntervalId = null;

  /**
   * Constructor Injection (DI), la fel ca în ASP.NET Core / C#.
   * @param {import('../data/CbtQuestionRepository.js').CbtQuestionRepository} repository
   * @param {import('./EventBus.js').EventBus} eventBus
   */
  constructor(repository, eventBus) {
    this.#repository = repository;
    this.#eventBus = eventBus;
  }

  /** @returns {boolean} */
  get isRunning() {
    return this.#isRunning;
  }

  /** @returns {Question | null} */
  get currentQuestion() {
    return this.#sessionQuestions[this.#currentIndex] ?? null;
  }

  /** @returns {number} */
  get currentIndex() {
    return this.#currentIndex;
  }

  /** @returns {number} */
  get totalQuestions() {
    return this.#sessionQuestions.length;
  }

  /** @returns {number} */
  get currentScore() {
    return this.#answers.filter((a) => a.isCorrect).length;
  }

  /** @returns {number} */
  get elapsedSeconds() {
    return this.#elapsedSeconds;
  }

  /** @returns {boolean} */
  get isCurrentQuestionAnswered() {
    return this.#currentQuestionAnswered;
  }

  /** @returns {boolean} */
  get hasNextQuestion() {
    return this.#currentIndex < this.#sessionQuestions.length - 1;
  }

  /** @returns {number} Progres procentual (0–100) */
  get progressPercentage() {
    if (this.#sessionQuestions.length === 0) return 0;
    const completed = this.#currentIndex + (this.#currentQuestionAnswered ? 1 : 0);
    return Math.round((completed / this.#sessionQuestions.length) * 100);
  }

  /**
   * Pornește o sesiune nouă de quiz cu filtrarea și amestecarea întrebărilor.
   * @param {QuizConfig} config
   * @returns {boolean} `true` dacă sesiunea a pornit, `false` dacă nu există întrebări.
   */
  start({
    category = CbtCategory.ALL,
    difficulty = DifficultyLevel.ALL,
    questionCount = 10,
    shuffleOptions = true,
  } = {}) {
    this.stop();

    const matching = this.#repository.findByCriteria({ category, difficulty });
    if (matching.length === 0) {
      return false;
    }

    const shuffled = this.#shuffleArray(matching);
    const limit = questionCount > 0 ? Math.min(questionCount, shuffled.length) : shuffled.length;

    this.#sessionQuestions = shuffled
      .slice(0, limit)
      .map((q) => (shuffleOptions ? this.#createQuestionWithShuffledOptions(q) : q));

    this.#answers = [];
    this.#currentIndex = 0;
    this.#currentQuestionAnswered = false;
    this.#activeCategory = category;
    this.#activeDifficulty = difficulty;
    this.#elapsedSeconds = 0;
    this.#isRunning = true;
    this.#questionStartTimestamp = Date.now();

    this.#startTimer();

    this.#eventBus.emit(QuizEvent.QUIZ_STARTED, this.#getSnapshot());
    this.#eventBus.emit(QuizEvent.QUESTION_CHANGED, this.#getSnapshot());

    return true;
  }

  /**
   * Înregistrează răspunsul utilizatorului pentru întrebarea curentă.
   * @param {number} selectedIndex
   * @returns {AnswerRecord | null}
   */
  submitAnswer(selectedIndex) {
    if (!this.#isRunning || this.#currentQuestionAnswered || !this.currentQuestion) {
      return null;
    }

    const timeSpentSeconds = (Date.now() - this.#questionStartTimestamp) / 1000;
    const record = new AnswerRecord(this.currentQuestion, selectedIndex, timeSpentSeconds);

    this.#answers.push(record);
    this.#currentQuestionAnswered = true;

    this.#eventBus.emit(QuizEvent.ANSWER_SUBMITTED, {
      record,
      snapshot: this.#getSnapshot(),
    });

    return record;
  }

  /**
   * Avansează la întrebarea următoare sau finalizează quiz-ul dacă era ultima întrebare.
   */
  next() {
    if (!this.#isRunning || !this.#currentQuestionAnswered) {
      return;
    }

    if (this.hasNextQuestion) {
      this.#currentIndex += 1;
      this.#currentQuestionAnswered = false;
      this.#questionStartTimestamp = Date.now();
      this.#eventBus.emit(QuizEvent.QUESTION_CHANGED, this.#getSnapshot());
    } else {
      this.#finish();
    }
  }

  /**
   * Oprește sesiunea curentă și eliberează timer-ul (similar cu `Dispose()`).
   */
  stop() {
    this.#stopTimer();
    this.#isRunning = false;
  }

  /**
   * Finalizează sesiunea și emite `QuizResult`.
   */
  #finish() {
    this.#stopTimer();
    this.#isRunning = false;

    const result = new QuizResult({
      answers: this.#answers,
      totalDurationSeconds: this.#elapsedSeconds,
      categoryFilter: this.#activeCategory,
      difficultyFilter: this.#activeDifficulty,
    });

    this.#eventBus.emit(QuizEvent.QUIZ_COMPLETED, result);
  }

  #startTimer() {
    this.#stopTimer();
    this.#timerIntervalId = window.setInterval(() => {
      this.#elapsedSeconds += 1;
      this.#eventBus.emit(QuizEvent.TIMER_TICK, this.#elapsedSeconds);
    }, 1000);
  }

  #stopTimer() {
    if (this.#timerIntervalId !== null) {
      window.clearInterval(this.#timerIntervalId);
      this.#timerIntervalId = null;
    }
  }

  /**
   * Snapshot imutabil al stării curente pentru UI (ViewModel).
   */
  #getSnapshot() {
    return Object.freeze({
      question: this.currentQuestion,
      currentIndex: this.#currentIndex,
      totalQuestions: this.#sessionQuestions.length,
      score: this.currentScore,
      elapsedSeconds: this.#elapsedSeconds,
      progressPercentage: this.progressPercentage,
      isAnswered: this.#currentQuestionAnswered,
      hasNextQuestion: this.hasNextQuestion,
    });
  }

  /**
   * Algoritmul Fisher-Yates pentru amestecare uniformă fără mutarea array-ului original.
   * @template T
   * @param {readonly T[]} items
   * @returns {T[]}
   */
  #shuffleArray(items) {
    const copy = [...items];
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  /**
   * Creează o nouă instanță imutabilă `Question` cu opțiunile amestecate și `correctIndex` remapat.
   * @param {Question} question
   * @returns {Question}
   */
  #createQuestionWithShuffledOptions(question) {
    const indexedOptions = question.options.map((text, idx) => ({
      text,
      isCorrect: idx === question.correctIndex,
    }));

    const shuffled = this.#shuffleArray(indexedOptions);
    const newCorrectIndex = shuffled.findIndex((item) => item.isCorrect);

    return new Question({
      id: question.id,
      category: question.category,
      difficulty: question.difficulty,
      prompt: question.prompt,
      options: shuffled.map((item) => item.text),
      correctIndex: newCorrectIndex,
      explanation: question.explanation,
      reference: question.reference,
    });
  }
}
