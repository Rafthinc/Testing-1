/**
 * @fileoverview Ecranul principal Visual Novel:
 * HUD de indicatori clinici, scenă ilustrată, casetă de dialog cu typewriter,
 * opțiuni ramificate, buton Înapoi (Rollback) și tracker de pași protocol.
 */

import { SceneIllustrationView } from './SceneIllustrationView.js';
import { TypewriterController } from './TypewriterController.js';

export class VisualNovelView {
  /** @type {HTMLElement} */
  #root;
  /** @type {SceneIllustrationView} */
  #illustration;
  /** @type {TypewriterController} */
  #typewriter;

  /** @type {HTMLElement} */
  #cravingBar;
  /** @type {HTMLElement} */
  #cravingVal;
  /** @type {HTMLElement} */
  #clarityBar;
  /** @type {HTMLElement} */
  #clarityVal;
  /** @type {HTMLElement} */
  #balanceBar;
  /** @type {HTMLElement} */
  #balanceVal;

  /** @type {HTMLElement} */
  #dialogueBox;
  /** @type {HTMLElement} */
  #dialogueText;
  /** @type {HTMLElement} */
  #clinicalNoteBox;
  /** @type {HTMLElement} */
  #clinicalNoteText;
  /** @type {HTMLElement} */
  #choicesContainer;
  /** @type {HTMLElement} */
  #protocolStrip;
  /** @type {HTMLElement} */
  #protocolCounter;

  /** @type {HTMLButtonElement} */
  #backBtn;
  /** @type {HTMLButtonElement} */
  #restartBtn;
  /** @type {HTMLInputElement} */
  #hintsToggle;

  /** @type {boolean} */
  #showClinicalHints = true;
  /** @type {any | null} */
  #currentSnapshot = null;

  /** @type {((choiceId: string) => void) | null} */
  #onSelectChoice = null;
  /** @type {(() => void) | null} */
  #onStepBack = null;
  /** @type {(() => void) | null} */
  #onRestart = null;
  /** @type {(() => void) | null} */
  #onOpenSummary = null;
  /** @type {((show: boolean) => void) | null} */
  #onToggleHints = null;

  /**
   * @param {string} elementId
   */
  constructor(elementId) {
    const el = document.getElementById(elementId);
    if (!el) throw new Error(`VisualNovelView: "#${elementId}" lipsește din DOM.`);
    this.#root = el;

    this.#illustration = new SceneIllustrationView(el);
    this.#dialogueText = /** @type {HTMLElement} */ (el.querySelector('#dialogue-text'));
    this.#typewriter = new TypewriterController(this.#dialogueText, 85);

    this.#cravingBar = /** @type {HTMLElement} */ (el.querySelector('#meter-craving-bar'));
    this.#cravingVal = /** @type {HTMLElement} */ (el.querySelector('#meter-craving-val'));
    this.#clarityBar = /** @type {HTMLElement} */ (el.querySelector('#meter-clarity-bar'));
    this.#clarityVal = /** @type {HTMLElement} */ (el.querySelector('#meter-clarity-val'));
    this.#balanceBar = /** @type {HTMLElement} */ (el.querySelector('#meter-balance-bar'));
    this.#balanceVal = /** @type {HTMLElement} */ (el.querySelector('#meter-balance-val'));

    this.#dialogueBox = /** @type {HTMLElement} */ (el.querySelector('#dialogue-box'));
    this.#clinicalNoteBox = /** @type {HTMLElement} */ (el.querySelector('#clinical-note-box'));
    this.#clinicalNoteText = /** @type {HTMLElement} */ (el.querySelector('#clinical-note-text'));
    this.#choicesContainer = /** @type {HTMLElement} */ (el.querySelector('#choices-container'));
    this.#protocolStrip = /** @type {HTMLElement} */ (el.querySelector('#protocol-chips'));
    this.#protocolCounter = /** @type {HTMLElement} */ (el.querySelector('#protocol-counter'));

    this.#backBtn = /** @type {HTMLButtonElement} */ (el.querySelector('#vn-back-btn'));
    this.#restartBtn = /** @type {HTMLButtonElement} */ (el.querySelector('#vn-restart-btn'));
    this.#hintsToggle = /** @type {HTMLInputElement} */ (el.querySelector('#hints-toggle'));

    this.#bindEvents();
  }

  show() {
    this.#root.classList.add('active');
    this.#root.removeAttribute('aria-hidden');
  }

  hide() {
    this.#typewriter.stop();
    this.#root.classList.remove('active');
    this.#root.setAttribute('aria-hidden', 'true');
  }

  /**
   * @param {boolean} showHints
   */
  setShowClinicalHints(showHints) {
    this.#showClinicalHints = showHints;
    this.#hintsToggle.checked = showHints;
    if (this.#currentSnapshot) {
      this.#renderChoices(this.#currentSnapshot.node);
    }
  }

  /**
   * @param {Object} handlers
   * @param {(choiceId: string) => void} handlers.onSelectChoice
   * @param {() => void} handlers.onStepBack
   * @param {() => void} handlers.onRestart
   * @param {() => void} handlers.onOpenSummary
   * @param {(show: boolean) => void} handlers.onToggleHints
   */
  bindHandlers({ onSelectChoice, onStepBack, onRestart, onOpenSummary, onToggleHints }) {
    this.#onSelectChoice = onSelectChoice;
    this.#onStepBack = onStepBack;
    this.#onRestart = onRestart;
    this.#onOpenSummary = onOpenSummary;
    this.#onToggleHints = onToggleHints;
  }

  /**
   * Redă starea curentă a motorului Visual Novel.
   * @param {any} snapshot
   */
  render(snapshot) {
    this.#currentSnapshot = snapshot;
    const { node, meters, canStepBack, unlockedSteps, allStepsCount } = snapshot;

    this.#renderMeters(meters);
    this.#illustration.render(node);
    this.#backBtn.disabled = !canStepBack;

    // Notă clinică CBT
    if (node.clinicalNote) {
      this.#clinicalNoteBox.hidden = false;
      this.#clinicalNoteText.textContent = node.clinicalNote;
    } else {
      this.#clinicalNoteBox.hidden = true;
    }

    // Tracker pași protocol
    this.#renderProtocolTracker(unlockedSteps, allStepsCount);

    // Efect typewriter + afișare opțiuni
    this.#choicesContainer.classList.add('is-revealing');
    this.#renderChoices(node);

    this.#typewriter.play(node.dialogue, () => {
      this.#choicesContainer.classList.remove('is-revealing');
    });
  }

  /**
   * @param {import('../models/MeterState.js').MeterState} meters
   */
  #renderMeters(meters) {
    this.#cravingBar.style.width = `${meters.craving}%`;
    this.#cravingVal.textContent = `${meters.craving}%`;

    this.#clarityBar.style.width = `${meters.clarity}%`;
    this.#clarityVal.textContent = `${meters.clarity}%`;

    this.#balanceBar.style.width = `${meters.balance}%`;
    this.#balanceVal.textContent = `${meters.balance}%`;
  }

  /**
   * @param {import('../models/StoryNode.js').StoryNode} node
   */
  #renderChoices(node) {
    this.#choicesContainer.replaceChildren();

    if (node.isEnding) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn btn-primary btn-lg';
      btn.textContent = 'Vezi raportul clinic & Protocolul tău →';
      btn.addEventListener('click', () => this.#onOpenSummary?.());
      this.#choicesContainer.appendChild(btn);
      return;
    }

    node.choices.forEach((choice, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'choice-btn';

      const num = document.createElement('span');
      num.className = 'choice-index';
      num.textContent = String(idx + 1);

      const content = document.createElement('div');
      content.className = 'choice-content';

      const text = document.createElement('span');
      text.className = 'choice-label';
      text.textContent = choice.label;
      content.appendChild(text);

      if (this.#showClinicalHints && choice.cbtTag) {
        const tag = document.createElement('span');
        tag.className = 'choice-tag';
        tag.textContent = choice.cbtTag;
        content.appendChild(tag);
      }

      btn.append(num, content);
      btn.addEventListener('click', () => {
        if (this.#typewriter.isTyping) {
          this.#typewriter.finishImmediately();
        }
        this.#onSelectChoice?.(choice.id);
      });

      this.#choicesContainer.appendChild(btn);
    });
  }

  /**
   * @param {{ id: string, title: string }[]} unlockedSteps
   * @param {number} allStepsCount
   */
  #renderProtocolTracker(unlockedSteps, allStepsCount) {
    this.#protocolCounter.textContent = `${unlockedSteps.length} / ${allStepsCount}`;
    this.#protocolStrip.replaceChildren();

    if (unlockedSteps.length === 0) {
      const empty = document.createElement('span');
      empty.className = 'protocol-empty';
      empty.textContent = 'Alege răspunsurile pentru a debloca pașii protocolului CBT–Nutriție.';
      this.#protocolStrip.appendChild(empty);
      return;
    }

    for (const step of unlockedSteps) {
      const chip = document.createElement('span');
      chip.className = 'protocol-chip';
      chip.textContent = `✓ ${step.title}`;
      this.#protocolStrip.appendChild(chip);
    }
  }

  #bindEvents() {
    this.#dialogueBox.addEventListener('click', () => {
      if (this.#typewriter.isTyping) {
        this.#typewriter.finishImmediately();
      }
    });

    this.#backBtn.addEventListener('click', () => this.#onStepBack?.());
    this.#restartBtn.addEventListener('click', () => this.#onRestart?.());
    this.#hintsToggle.addEventListener('change', () => {
      this.#onToggleHints?.(this.#hintsToggle.checked);
    });
  }
}
