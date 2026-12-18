/**
 * @fileoverview Componentă vizuală ce redă fundalul ilustrat SVG al scenei Visual Novel
 * în funcție de atmosfera clinică (`BackdropMood`) și vorbitor (`SpeakerType`).
 * Zero imagini externe grele — încărcare instant pe mobil.
 */

import { BackdropMood, SpeakerMeta } from '../enums/SimulatorEnums.js';

const SCENE_SVG_MAP = Object.freeze({
  [BackdropMood.KITCHEN_NIGHT]: `
    <svg viewBox="0 0 800 260" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id="sky-night" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#0f172a"/>
          <stop offset="100%" stop-color="#1e293b"/>
        </linearGradient>
        <radialGradient id="fridge-glow" cx="72%" cy="52%" r="42%">
          <stop offset="0%" stop-color="#fde68a" stop-opacity="0.55"/>
          <stop offset="100%" stop-color="#fde68a" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <rect width="800" height="260" fill="url(#sky-night)"/>
      <rect width="800" height="260" fill="url(#fridge-glow)"/>
      <!-- Fereastră noapte + lună -->
      <rect x="70" y="34" width="150" height="110" rx="10" fill="#0b1222" stroke="#334155" stroke-width="4"/>
      <circle cx="170" cy="68" r="16" fill="#fef3c7" opacity="0.85"/>
      <circle cx="105" cy="58" r="2" fill="#e2e8f0" opacity="0.7"/>
      <circle cx="132" cy="82" r="2" fill="#e2e8f0" opacity="0.5"/>
      <!-- Blat bucătărie -->
      <rect x="0" y="195" width="800" height="65" fill="#172033"/>
      <line x1="0" y1="195" x2="800" y2="195" stroke="#334155" stroke-width="2"/>
      <!-- Frigider cu lumină caldă -->
      <rect x="545" y="28" width="135" height="205" rx="14" fill="#334155" stroke="#64748b" stroke-width="3"/>
      <rect x="557" y="42" width="111" height="110" rx="8" fill="#fef3c7" opacity="0.22"/>
      <line x1="545" y1="162" x2="680" y2="162" stroke="#475569" stroke-width="3"/>
      <rect x="560" y="72" width="8" height="40" rx="4" fill="#cbd5e1"/>
      <!-- Ceas 22:15 -->
      <circle cx="370" cy="76" r="26" fill="#1e293b" stroke="#64748b" stroke-width="3"/>
      <line x1="370" y1="76" x2="358" y2="68" stroke="#f8fafc" stroke-width="3" stroke-linecap="round"/>
      <line x1="370" y1="76" x2="386" y2="76" stroke="#fbbf24" stroke-width="2.5" stroke-linecap="round"/>
    </svg>
  `,
  [BackdropMood.COGNITIVE_FREEZE]: `
    <svg viewBox="0 0 800 260" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id="bg-freeze" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#172554"/>
          <stop offset="100%" stop-color="#134e4a"/>
        </linearGradient>
      </defs>
      <rect width="800" height="260" fill="url(#bg-freeze)"/>
      <circle cx="400" cy="130" r="95" fill="none" stroke="#5eead4" stroke-width="2" stroke-dasharray="8 8" opacity="0.45"/>
      <circle cx="400" cy="130" r="62" fill="#0f766e" opacity="0.35"/>
      <!-- Triunghi cognitiv CBT (A-B-C) -->
      <polygon points="400,66 462,172 338,172" fill="none" stroke="#99f6e4" stroke-width="4" stroke-linejoin="round"/>
      <circle cx="400" cy="66" r="11" fill="#ffffff"/>
      <circle cx="462" cy="172" r="11" fill="#5eead4"/>
      <circle cx="338" cy="172" r="11" fill="#5eead4"/>
      <!-- Simbol Pause -->
      <rect x="387" y="114" width="9" height="32" rx="4" fill="#fef3c7"/>
      <rect x="404" y="114" width="9" height="32" rx="4" fill="#fef3c7"/>
    </svg>
  `,
  [BackdropMood.PAUSE_REFLECT]: `
    <svg viewBox="0 0 800 260" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id="bg-pause" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#0f3d3e"/>
          <stop offset="100%" stop-color="#1e3a5f"/>
        </linearGradient>
      </defs>
      <rect width="800" height="260" fill="url(#bg-pause)"/>
      <!-- Valuri calme de respirație -->
      <path d="M0 175 Q 200 135 400 175 T 800 175 L 800 260 L 0 260 Z" fill="#14b8a6" opacity="0.18"/>
      <path d="M0 200 Q 200 165 400 200 T 800 200 L 800 260 L 0 260 Z" fill="#2dd4bf" opacity="0.22"/>
      <!-- Pahar cu apă (ancoră pauză 90s) -->
      <polygon points="366,76 434,76 424,186 376,186" fill="#e0f2fe" opacity="0.2" stroke="#bae6fd" stroke-width="3"/>
      <polygon points="370,118 430,118 424,183 376,183" fill="#38bdf8" opacity="0.45"/>
      <circle cx="392" cy="145" r="4" fill="#ffffff" opacity="0.7"/>
      <circle cx="408" cy="134" r="3" fill="#ffffff" opacity="0.6"/>
    </svg>
  `,
  [BackdropMood.NUTRITION_CARE]: `
    <svg viewBox="0 0 800 260" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id="bg-nutri" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#143a2e"/>
          <stop offset="100%" stop-color="#1e463a"/>
        </linearGradient>
      </defs>
      <rect width="800" height="260" fill="url(#bg-nutri)"/>
      <ellipse cx="400" cy="195" rx="180" ry="20" fill="#0b241c" opacity="0.6"/>
      <!-- Bol echilibrat proteic -->
      <path d="M315 135 C315 190 485 190 485 135 Z" fill="#f8fafc" stroke="#cbd5e1" stroke-width="3"/>
      <ellipse cx="400" cy="135" rx="85" ry="18" fill="#fef3c7"/>
      <circle cx="370" cy="132" r="10" fill="#10b981"/>
      <circle cx="405" cy="130" r="12" fill="#f59e0b"/>
      <circle cx="432" cy="135" r="9" fill="#6366f1"/>
      <!-- Frunză simbol echilibru -->
      <path d="M400 95 C418 70 448 75 440 100 C428 112 408 108 400 95 Z" fill="#34d399" opacity="0.85"/>
    </svg>
  `,
  [BackdropMood.CALM_EVENING]: `
    <svg viewBox="0 0 800 260" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id="bg-calm" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#1e293b"/>
          <stop offset="100%" stop-color="#115e59"/>
        </linearGradient>
      </defs>
      <rect width="800" height="260" fill="url(#bg-calm)"/>
      <!-- Cană de ceai cald + abur -->
      <rect x="352" y="118" width="90" height="72" rx="14" fill="#fef3c7"/>
      <path d="M442 134 C466 134 466 172 442 172" fill="none" stroke="#fef3c7" stroke-width="8" stroke-linecap="round"/>
      <ellipse cx="397" cy="122" rx="40" ry="9" fill="#d97706" opacity="0.7"/>
      <path d="M378 96 Q 370 78 380 62" fill="none" stroke="#99f6e4" stroke-width="3" stroke-linecap="round" opacity="0.7"/>
      <path d="M400 94 Q 392 74 402 56" fill="none" stroke="#99f6e4" stroke-width="3" stroke-linecap="round" opacity="0.8"/>
      <path d="M420 98 Q 412 80 422 66" fill="none" stroke="#99f6e4" stroke-width="3" stroke-linecap="round" opacity="0.65"/>
      <circle cx="170" cy="65" r="22" fill="#fde68a" opacity="0.35"/>
      <circle cx="620" cy="80" r="4" fill="#ffffff" opacity="0.6"/>
      <circle cx="660" cy="52" r="3" fill="#ffffff" opacity="0.5"/>
    </svg>
  `,
  [BackdropMood.CYCLE_WARNING]: `
    <svg viewBox="0 0 800 260" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id="bg-warn" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#2a1621"/>
          <stop offset="100%" stop-color="#3b1d2e"/>
        </linearGradient>
      </defs>
      <rect width="800" height="260" fill="url(#bg-warn)"/>
      <!-- Săgeată circulară simbolizând ciclul impuls-vinovăție -->
      <circle cx="400" cy="130" r="68" fill="none" stroke="#fda4af" stroke-width="5" stroke-dasharray="140 28" opacity="0.75"/>
      <polygon points="462,92 478,112 452,112" fill="#fda4af"/>
      <circle cx="400" cy="130" r="26" fill="#be123c" opacity="0.35"/>
      <text x="400" y="138" text-anchor="middle" fill="#ffe4e6" font-size="24" font-family="sans-serif" font-weight="bold">!</text>
    </svg>
  `,
});

export class SceneIllustrationView {
  /** @type {HTMLElement} */
  #backdropContainer;
  /** @type {HTMLElement} */
  #speakerBadgeEl;
  /** @type {HTMLElement} */
  #speakerNameEl;
  /** @type {HTMLElement} */
  #speakerRoleEl;
  /** @type {HTMLElement} */
  #clockBadgeEl;
  /** @type {HTMLElement} */
  #actBadgeEl;

  /**
   * @param {HTMLElement} root
   */
  constructor(root) {
    this.#backdropContainer = /** @type {HTMLElement} */ (root.querySelector('#scene-svg-host'));
    this.#speakerBadgeEl = /** @type {HTMLElement} */ (root.querySelector('#speaker-avatar-badge'));
    this.#speakerNameEl = /** @type {HTMLElement} */ (root.querySelector('#speaker-name'));
    this.#speakerRoleEl = /** @type {HTMLElement} */ (root.querySelector('#speaker-role'));
    this.#clockBadgeEl = /** @type {HTMLElement} */ (root.querySelector('#scene-clock'));
    this.#actBadgeEl = /** @type {HTMLElement} */ (root.querySelector('#scene-act'));
  }

  /**
   * Actualizează fundalul scenei, ora și identitatea vorbitorului.
   * @param {import('../models/StoryNode.js').StoryNode} node
   */
  render(node) {
    const svgMarkup = SCENE_SVG_MAP[node.mood] ?? SCENE_SVG_MAP[BackdropMood.KITCHEN_NIGHT];
    this.#backdropContainer.innerHTML = svgMarkup;
    this.#backdropContainer.dataset.mood = node.mood;

    const meta = SpeakerMeta[node.speaker];
    this.#speakerBadgeEl.textContent = meta.badge;
    this.#speakerBadgeEl.dataset.speaker = node.speaker.toLowerCase();
    this.#speakerNameEl.textContent = meta.label;
    this.#speakerRoleEl.textContent = meta.role;

    this.#clockBadgeEl.textContent = node.timeLabel;
    this.#actBadgeEl.textContent = node.actLabel;
  }
}
