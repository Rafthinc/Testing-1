/**
 * Enum-uri TypeScript pentru emoții, tipuri de gânduri și ecrane.
 */

export enum EmotionId {
  ANXIETY = 'ANXIETY',
  SADNESS = 'SADNESS',
  ANGER = 'ANGER',
  GUILT = 'GUILT',
  SHAME = 'SHAME',
  JEALOUSY = 'JEALOUSY',
  ENVY = 'ENVY',
  JOY = 'JOY',
  CALM = 'CALM',
}

export enum ThoughtForm {
  WORDS = 'WORDS',
  IMAGE = 'IMAGE',
  MEMORY = 'MEMORY',
}

export enum AppViewId {
  HOME = 'view-home',
  EXAMPLES = 'view-examples',
  RECORD = 'view-record',
  JOURNAL = 'view-journal',
}

export type EmotionGroup = 'primary' | 'social' | 'resource';
