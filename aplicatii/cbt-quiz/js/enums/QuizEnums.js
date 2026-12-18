/**
 * @fileoverview Enums și constante de domeniu pentru aplicația CBT Quiz.
 * În JavaScript, `Object.freeze` emulează comportamentul unui `enum` din C#.
 */

/**
 * Categorii principale din Terapia Cognitiv-Comportamentală (CBT).
 * Echivalent C#: `public enum CbtCategory`
 * @readonly
 * @enum {string}
 */
export const CbtCategory = Object.freeze({
  ALL: 'ALL',
  COGNITIVE_DISTORTIONS: 'COGNITIVE_DISTORTIONS',
  COGNITIVE_MODEL: 'COGNITIVE_MODEL',
  TECHNIQUES: 'TECHNIQUES',
  CLINICAL_APPLICATION: 'CLINICAL_APPLICATION',
});

/**
 * Etichete afișabile pentru categoriile CBT (similar cu `[Description]` attribute în C#).
 * @readonly
 * @type {Readonly<Record<string, string>>}
 */
export const CbtCategoryLabels = Object.freeze({
  [CbtCategory.ALL]: 'Toate categoriile',
  [CbtCategory.COGNITIVE_DISTORTIONS]: 'Distorsiuni Cognitive',
  [CbtCategory.COGNITIVE_MODEL]: 'Modelul Cognitiv (Beck & ABC)',
  [CbtCategory.TECHNIQUES]: 'Tehnici și Intervenții CBT',
  [CbtCategory.CLINICAL_APPLICATION]: 'Aplicare Clinică',
});

/**
 * Niveluri de dificultate ale întrebărilor.
 * Echivalent C#: `public enum DifficultyLevel`
 * @readonly
 * @enum {string}
 */
export const DifficultyLevel = Object.freeze({
  ALL: 'ALL',
  BEGINNER: 'BEGINNER',
  INTERMEDIATE: 'INTERMEDIATE',
  ADVANCED: 'ADVANCED',
});

/**
 * Etichete afișabile pentru dificultăți.
 * @readonly
 * @type {Readonly<Record<string, string>>}
 */
export const DifficultyLabels = Object.freeze({
  [DifficultyLevel.ALL]: 'Toate nivelurile',
  [DifficultyLevel.BEGINNER]: 'Începător',
  [DifficultyLevel.INTERMEDIATE]: 'Intermediar',
  [DifficultyLevel.ADVANCED]: 'Avansat',
});

/**
 * Ecranele aplicației (State Machine pentru navigație).
 * @readonly
 * @enum {string}
 */
export const ScreenType = Object.freeze({
  START: 'start-screen',
  QUIZ: 'quiz-screen',
  RESULT: 'result-screen',
});

/**
 * Evenimente de domeniu publicate prin EventBus (similar cu C# `event EventHandler<T>`).
 * @readonly
 * @enum {string}
 */
export const QuizEvent = Object.freeze({
  QUIZ_STARTED: 'quiz:started',
  QUESTION_CHANGED: 'quiz:questionChanged',
  ANSWER_SUBMITTED: 'quiz:answerSubmitted',
  QUIZ_COMPLETED: 'quiz:completed',
  TIMER_TICK: 'quiz:timerTick',
  PWA_INSTALLABLE: 'pwa:installable',
  PWA_INSTALLED: 'pwa:installed',
  PWA_CONNECTIVITY_CHANGED: 'pwa:connectivityChanged',
  PWA_UPDATE_AVAILABLE: 'pwa:updateAvailable',
});
