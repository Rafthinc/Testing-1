// Compiled from src/enums/StoryEnums.ts
export var SpeakerId;
(function (SpeakerId) {
  SpeakerId['NARRATOR'] = 'NARRATOR';
  SpeakerId['ELENA'] = 'ELENA';
  SpeakerId['AUTO_THOUGHT'] = 'AUTO_THOUGHT';
  SpeakerId['CBT_GUIDE'] = 'CBT_GUIDE';
})(SpeakerId || (SpeakerId = {}));

export var SceneId;
(function (SceneId) {
  SceneId['HOME_ARRIVAL'] = 'HOME_ARRIVAL';
  SceneId['KITCHEN_TEMPTATION'] = 'KITCHEN_TEMPTATION';
  SceneId['SOFA_PAUSE'] = 'SOFA_PAUSE';
  SceneId['CALM_TEA'] = 'CALM_TEA';
})(SceneId || (SceneId = {}));

export var EndingId;
(function (EndingId) {
  EndingId['CBT_DECOMPRESSION'] = 'ending-cbt';
  EndingId['NUTRITIONAL_RESET'] = 'ending-nutrition';
  EndingId['STOPPED_LAPSE'] = 'ending-recovery';
  EndingId['SUGAR_CYCLE'] = 'ending-cycle';
})(EndingId || (EndingId = {}));

export const SPEAKER_STYLES = Object.freeze({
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

export const SCENE_ASSETS = Object.freeze({
  [SceneId.HOME_ARRIVAL]: './assets/scenes/scene-home-arrival.jpg',
  [SceneId.KITCHEN_TEMPTATION]: './assets/scenes/scene-kitchen-temptation.jpg',
  [SceneId.SOFA_PAUSE]: './assets/scenes/scene-sofa-pause.jpg',
  [SceneId.CALM_TEA]: './assets/scenes/scene-calm-tea.jpg',
});
