/**
 * Enum-uri reale TypeScript (identice ca idee cu `public enum` din C#).
 */

export enum SpeakerId {
  NARRATOR = 'NARRATOR',
  ELENA = 'ELENA',
  AUTO_THOUGHT = 'AUTO_THOUGHT',
  CBT_GUIDE = 'CBT_GUIDE',
}

export enum SceneId {
  HOME_ARRIVAL = 'HOME_ARRIVAL',
  KITCHEN_TEMPTATION = 'KITCHEN_TEMPTATION',
  SOFA_PAUSE = 'SOFA_PAUSE',
  CALM_TEA = 'CALM_TEA',
}

export enum EndingId {
  CBT_DECOMPRESSION = 'ending-cbt',
  NUTRITIONAL_RESET = 'ending-nutrition',
  STOPPED_LAPSE = 'ending-recovery',
  SUGAR_CYCLE = 'ending-cycle',
}

export interface ISpeakerStyle {
  readonly displayName: string;
  readonly subtitle: string;
  readonly accentClass: string;
}

export const SPEAKER_STYLES: Readonly<Record<SpeakerId, ISpeakerStyle>> = Object.freeze({
  [SpeakerId.NARRATOR]: {
    displayName: 'Scenă',
    subtitle: '18:15 • Acasă',
    accentClass: 'speaker-narrator',
  },
  [SpeakerId.ELENA]: {
    displayName: 'Elena',
    subtitle: 'După muncă',
    accentClass: 'speaker-elena',
  },
  [SpeakerId.AUTO_THOUGHT]: {
    displayName: 'Gând Automat',
    subtitle: 'Impuls rapid',
    accentClass: 'speaker-thought',
  },
  [SpeakerId.CBT_GUIDE]: {
    displayName: 'Ghid CBT & Nutriție',
    subtitle: 'Stop-cadru clinic',
    accentClass: 'speaker-guide',
  },
});

export const SCENE_ASSETS: Readonly<Record<SceneId, string>> = Object.freeze({
  [SceneId.HOME_ARRIVAL]: './assets/scenes/scene-home-arrival.jpg',
  [SceneId.KITCHEN_TEMPTATION]: './assets/scenes/scene-kitchen-temptation.jpg',
  [SceneId.SOFA_PAUSE]: './assets/scenes/scene-sofa-pause.jpg',
  [SceneId.CALM_TEA]: './assets/scenes/scene-calm-tea.jpg',
});
