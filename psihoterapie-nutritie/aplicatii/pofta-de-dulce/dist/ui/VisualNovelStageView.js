// Compiled from src/ui/VisualNovelStageView.ts
import { SCENE_ASSETS, SPEAKER_STYLES } from '../enums/StoryEnums.js';
import { TypewriterEffect } from './TypewriterEffect.js';

export class VisualNovelStageView {
  root;
  sceneImage;
  chapterLabel;
  clockLabel;
  cravingVal;
  cravingBar;
  clarityVal;
  clarityBar;
  calmVal;
  calmBar;
  thoughtBubble;
  choicesOverlay;
  dialogueBox;
  speakerName;
  dialogueText;
  continueIndicator;
  backBtn;
  restartBtn;
  tagsBtn;
  typewriter;
  handlers = null;
  currentSnapshot = null;
  showCbtTags = true;

  constructor(elementId) {
    const el = document.getElementById(elementId);
    if (!el) throw new Error(`VisualNovelStageView: "#${elementId}" lipsește din DOM.`);
    this.root = el;

    this.sceneImage = this.require('#vn-scene-img');
    this.chapterLabel = this.require('#vn-chapter');
    this.clockLabel = this.require('#vn-clock');

    this.cravingVal = this.require('#hud-craving-val');
    this.cravingBar = this.require('#hud-craving-bar');
    this.clarityVal = this.require('#hud-clarity-val');
    this.clarityBar = this.require('#hud-clarity-bar');
    this.calmVal = this.require('#hud-calm-val');
    this.calmBar = this.require('#hud-calm-bar');

    this.thoughtBubble = this.require('#vn-thought-bubble');
    this.choicesOverlay = this.require('#vn-choices-overlay');

    this.dialogueBox = this.require('#vn-dialogue-box');
    this.speakerName = this.require('#vn-speaker-name');
    this.dialogueText = this.require('#vn-dialogue-text');
    this.continueIndicator = this.require('#vn-continue-indicator');

    this.backBtn = this.require('#vn-back-btn');
    this.restartBtn = this.require('#vn-restart-btn');
    this.tagsBtn = this.require('#vn-tags-btn');

    this.typewriter = new TypewriterEffect(this.dialogueText, 85);
    this.bindEvents();
  }

  bindHandlers(handlers) {
    this.handlers = handlers;
  }

  setShowCbtTags(show) {
    this.showCbtTags = show;
    this.tagsBtn.classList.toggle('is-active', show);
    this.tagsBtn.setAttribute('aria-pressed', String(show));
    if (this.currentSnapshot && !this.typewriter.isTyping) {
      this.renderChoicesIfNeeded(this.currentSnapshot.beat);
    }
  }

  show() {
    this.root.classList.add('active');
    this.root.removeAttribute('aria-hidden');
  }

  hide() {
    this.typewriter.stop();
    this.root.classList.remove('active');
    this.root.setAttribute('aria-hidden', 'true');
  }

  render(snapshot) {
    this.currentSnapshot = snapshot;
    const { beat, metrics, canStepBack } = snapshot;

    const nextSrc = SCENE_ASSETS[beat.scene];
    if (this.sceneImage.dataset.scene !== beat.scene) {
      this.sceneImage.classList.add('is-swapping');
      this.sceneImage.dataset.scene = beat.scene;
      this.sceneImage.src = nextSrc;
      window.setTimeout(() => this.sceneImage.classList.remove('is-swapping'), 120);
    }

    this.chapterLabel.textContent = beat.chapter;
    this.clockLabel.textContent = beat.time;
    this.backBtn.disabled = !canStepBack;

    this.cravingVal.textContent = `${metrics.craving}%`;
    this.cravingBar.style.width = `${metrics.craving}%`;
    this.clarityVal.textContent = `${metrics.clarity}%`;
    this.clarityBar.style.width = `${metrics.clarity}%`;
    this.calmVal.textContent = `${metrics.calm}%`;
    this.calmBar.style.width = `${metrics.calm}%`;

    if (beat.thoughtBubble) {
      this.thoughtBubble.textContent = beat.thoughtBubble;
      this.thoughtBubble.hidden = false;
    } else {
      this.thoughtBubble.hidden = true;
    }

    const style = SPEAKER_STYLES[beat.speaker];
    this.speakerName.textContent = style.displayName;
    this.speakerName.className = `vn-speaker-name ${style.accentClass}`;
    this.dialogueBox.dataset.speaker = beat.speaker.toLowerCase();

    this.choicesOverlay.hidden = true;
    this.choicesOverlay.replaceChildren();
    this.continueIndicator.hidden = true;

    this.typewriter.play(beat.text, () => {
      this.onDialogueRevealed(beat);
    });
  }

  onDialogueRevealed(beat) {
    if (beat.choices && beat.choices.length > 0) {
      this.renderChoicesIfNeeded(beat);
      this.continueIndicator.hidden = true;
    } else if (beat.ending) {
      this.continueIndicator.textContent = 'Vezi jurnalul CBT & Rezultatul ▸';
      this.continueIndicator.hidden = false;
    } else {
      this.continueIndicator.textContent = 'Atinge pentru a continua ▾';
      this.continueIndicator.hidden = false;
    }
  }

  renderChoicesIfNeeded(beat) {
    if (!beat.choices || beat.choices.length === 0) {
      this.choicesOverlay.hidden = true;
      return;
    }

    this.choicesOverlay.replaceChildren();
    this.choicesOverlay.hidden = false;

    beat.choices.forEach((choice) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'vn-choice-btn';

      const textSpan = document.createElement('span');
      textSpan.className = 'vn-choice-text';
      textSpan.textContent = choice.text;
      btn.appendChild(textSpan);

      if (this.showCbtTags && choice.cbtLabel) {
        const tag = document.createElement('span');
        tag.className = 'vn-choice-tag';
        tag.textContent = choice.cbtLabel;
        btn.appendChild(tag);
      }

      btn.addEventListener('click', (event) => {
        event.stopPropagation();
        this.handlers?.onSelectChoice(choice.id);
      });

      this.choicesOverlay.appendChild(btn);
    });
  }

  bindEvents() {
    this.dialogueBox.addEventListener('click', () => {
      if (!this.currentSnapshot) return;

      if (this.typewriter.isTyping) {
        this.typewriter.finishNow();
        return;
      }

      const beat = this.currentSnapshot.beat;
      if (beat.ending) {
        this.handlers?.onOpenEndingReport();
      } else if (!beat.choices || beat.choices.length === 0) {
        this.handlers?.onAdvanceLinear();
      }
    });

    this.backBtn.addEventListener('click', () => this.handlers?.onStepBack());
    this.restartBtn.addEventListener('click', () => this.handlers?.onRestart());
    this.tagsBtn.addEventListener('click', () => {
      this.handlers?.onToggleTags(!this.showCbtTags);
    });
  }

  require(selector) {
    const el = this.root.querySelector(selector);
    if (!el) throw new Error(`VisualNovelStageView: selector "${selector}" negăsit.`);
    return el;
  }
}
