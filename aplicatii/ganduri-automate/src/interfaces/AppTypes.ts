/**
 * Interfețe TypeScript pentru definiția emoțiilor, exemplelor clinice și intrărilor de jurnal.
 */

import { EmotionGroup, EmotionId, ThoughtForm } from '../enums/AppEnums.js';

export interface IEmotionDefinition {
  readonly id: EmotionId;
  readonly label: string;
  readonly shortLabel: string;
  readonly group: EmotionGroup;
  readonly beckTheme: string;
  readonly color: string;
  readonly softBg: string;
  readonly isPositive: boolean;
  readonly guidedQuestions: readonly string[];
  readonly bodySensations: readonly string[];
  readonly quickBehaviors: readonly string[];
}

export interface IExampleQuizOption {
  readonly text: string;
  readonly isCorrect: boolean;
  readonly feedback: string;
}

export interface IAwarenessExample {
  readonly id: string;
  readonly emotionId: EmotionId;
  readonly title: string;
  readonly imageSrc: string;
  readonly imageAlt: string;
  readonly situation: string;
  readonly characterReaction: string;
  readonly beckThemeLabel: string;
  readonly questionPrompt: string;
  readonly options: readonly IExampleQuizOption[];
  readonly takeaway: string;
}

export interface IThoughtEntryDTO {
  readonly id: string;
  readonly createdAt: string;
  readonly emotionId: EmotionId;
  readonly intensity: number;
  readonly bodySensations: readonly string[];
  readonly situation: string;
  readonly thoughtForm: ThoughtForm;
  readonly selectedQuestion: string;
  readonly automaticThought: string;
  readonly behavior: string;
}

export interface IEmotionFrequencyStat {
  readonly emotionId: EmotionId;
  readonly label: string;
  readonly color: string;
  readonly count: number;
  readonly averageIntensity: number;
  readonly percentageOfTotal: number;
}

export interface IJournalAnalytics {
  readonly totalEntries: number;
  readonly minIntensity: number;
  readonly maxIntensity: number;
  readonly averageIntensity: number;
  readonly positiveMomentsCount: number;
  readonly frequencyStats: readonly IEmotionFrequencyStat[];
  readonly clinicalInsight: string;
}
