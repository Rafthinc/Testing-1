/**
 * @fileoverview Enum-uri imutabile pentru Simulatorul Interactiv CBT–Nutrițional.
 * Echivalent C#: `public enum`
 */

/** @readonly @enum {string} */
export const SpeakerType = Object.freeze({
  NARRATOR: 'NARRATOR',
  INNER_VOICE: 'INNER_VOICE',
  THERAPIST: 'THERAPIST',
});

/** @readonly @type {Readonly<Record<string, { label: string, role: string, badge: string }>>} */
export const SpeakerMeta = Object.freeze({
  [SpeakerType.NARRATOR]: Object.freeze({
    label: 'Scenariu',
    role: 'Contextul serii',
    badge: 'S',
  }),
  [SpeakerType.INNER_VOICE]: Object.freeze({
    label: 'Gândul tău automat',
    role: 'Dialog interior',
    badge: 'G',
  }),
  [SpeakerType.THERAPIST]: Object.freeze({
    label: 'Ghid CBT & Nutriție',
    role: 'Intervenție clinică',
    badge: 'CBT',
  }),
});

/** @readonly @enum {string} */
export const BackdropMood = Object.freeze({
  KITCHEN_NIGHT: 'kitchen-night',
  PAUSE_REFLECT: 'pause-reflect',
  COGNITIVE_FREEZE: 'cognitive-freeze',
  NUTRITION_CARE: 'nutrition-care',
  CALM_EVENING: 'calm-evening',
  CYCLE_WARNING: 'cycle-warning',
});

/** @readonly @enum {string} */
export const EndingType = Object.freeze({
  MASTERY: 'ending-mastery',
  NUTRITIONAL: 'ending-nutritional',
  RECOVERY: 'ending-recovery',
  CYCLE: 'ending-cycle',
});

/** @readonly @enum {string} */
export const SimulatorEvent = Object.freeze({
  SIMULATION_STARTED: 'sim:started',
  NODE_ENTERED: 'sim:nodeEntered',
  CHOICE_SELECTED: 'sim:choiceSelected',
  STEP_UNDONE: 'sim:stepUndone',
  SIMULATION_ENDED: 'sim:ended',
  PWA_INSTALLABLE: 'pwa:installable',
  PWA_INSTALLED: 'pwa:installed',
  PWA_CONNECTIVITY_CHANGED: 'pwa:connectivityChanged',
});
