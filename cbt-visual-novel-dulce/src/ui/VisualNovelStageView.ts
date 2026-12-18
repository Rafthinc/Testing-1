/**
 * Scena principală Visual Novel (format telefon 9:16):
 * Fundal ilustrat full-bleed cu cross-fade, HUD compact sus,
 * gânduri automate / alegeri plutitoare și casetă de dialog frosted-glass jos (stil Ren'Py).
 */

import { SCENE_ASSETS, SPEAKER_STYLES } from '../enums/StoryEnums.js';
import { IEngineSnapshot, IStoryBeatDTO } from '../interfaces/StoryTypes.js';
import { TypewriterEffect } from './TypewriterEffect.js';

export interface IStageHandlers {
  readonly onAdvanceLinear: () => void;
  readonly onSelectChoice: (choiceId: string) => void;
  readonly onStepBack: () => void;
  readonly onRestart: () => void;
  readonly onOpenEndingReport: () => void;
  readonly onToggleTags: (show: boolean) => void;
}

export class VisualNovelStageView {
  private readonly root: HTMLElement;
  private readonly sceneImage: HTMLImageElement;
  private readonly chapterLabel: HTMLElement;
  private readonly clockLabel: HTMLElement;

  private readonly cravingVal: HTMLElement;
  private readonly cravingBar: HTMLElement;
  private readonly clarityVal: HTMLElement;
  private readonly clarityBar: HTMLElement;
  private readonly calmVal: HTMLElement;
  private readonly calmBar: HTMLElement;

  private readonly thoughtBubble: HTMLElement;
  private readonly choicesOverlay: HTMLElement;

  private readonly dialogueBox: HTMLElement;
  private readonly speakerName: HTMLElement;
  private readonly dialogueText: HTMLElement;
  private readonly continueIndicator: HTMLElement;

  private readonly backBtn: HTMLButtonElement;
  private readonly restartBtn: HTMLButtonElement;
  private readonly tagsBtn: HTMLButtonElement;

  private readonly typewriter: TypewriterEffect;
  private handlers: IStageHandlers | null = null;
  private currentSnapshot: IEngineSnapshot | null = null;
  private showCbtTags = true;

  public constructor(elementId: string) {
    const el = document.getElementById(elementId);
    if (!el) throw new Error(`VisualNovelStageView: "#${elementId}" lipsește din DOM.`);
    this.root = el;

    this.sceneImage = this.require<HTMLImageElement>('#vn-scene-img');
    this.chapterLabel = this.require<HTMLElement>('#vn-chapter');
    this.clockLabel = this.require<HTMLElement>('#vn-clock');

    this.cravingVal = this.require<HTMLElement>('#hud-craving-val');
    this.cravingBar = this.require<HTMLElement>('#hud-craving-bar');
    this.clarityVal = this.require<HTMLElement>('#hud-clarity-val');
    this.clarityBar = this.require<HTMLElement>('#hud-clarity-bar');
    this.calmVal = this.require<HTMLElement>('#hud-calm-val');
    this.calmBar = this.require<HTMLElement>('#hud-calm-bar');

    this.thoughtBubble = this.require<HTMLElement>('#vn-thought-bubble');
    this.choicesOverlay = this.require<HTMLElement>('#vn-choices-overlay');

    this.dialogueBox = this.require<HTMLElement>('#vn-dialogue-box');
    this.speakerName = this.require<HTMLElement>('#vn-speaker-name');
    this.dialogueText = this.require<HTMLElement>('#vn-dialogue-text');
    this.continueIndicator = this.require<HTMLElement>('#vn-continue-indicator');

    this.backBtn = this.require<HTMLButtonElement>('#vn-back-btn');
    this.restartBtn = this.require<HTMLButtonElement>('#vn-restart-btn');
    this.tagsBtn = this.require<HTMLButtonElement>('#vn-tags-btn');

    this.typewriter = new TypewriterEffect(this.dialogueText, 85);
    this.bindEvents();
  }

  public bindHandlers(handlers: IStageHandlers): void {
    this.handlers = handlers;
  }

  public setShowCbtTags(show: boolean): void {
    this.showCbtTags = show;
    this.tagsBtn.classList.toggle('is-active', show);
    this.tagsBtn.setAttribute('aria-pressed', String(show));
    if (this.currentSnapshot && !this.typewriter.isTyping) {
      this.renderChoicesIfNeeded(this.currentSnapshot.beat);
    }
  }

  public show(): void {
    this.root.classList.add('active');
    this.root.removeAttribute('aria-hidden');
  }

  public hide(): void {
    this.typewriter.stop();
    this.root.classList.remove('active');
    this.root.setAttribute('aria-hidden', 'true');
  }

  public render(snapshot: IEngineSnapshot): void {
    this.currentSnapshot = snapshot;
    const { beat, metrics, canStepBack } = snapshot;

    // 1. Fundal ilustrat cu tranziție lină
    const nextSrc = SCENE_ASSETS[beat.scene];
    if (this.sceneImage.dataset.scene !== beat.scene) {
      this.sceneImage.classList.add('is-swapping');
      this.sceneImage.dataset.scene = beat.scene;
      this.sceneImage.src = nextSrc;
      window.setTimeout(() => this.sceneImage.classList.remove('is-swapping'), 120);
    }

    // 2. HUD compact sus
    this.chapterLabel.textContent = beat.chapter;
    this.clockLabel.textContent = beat.time;
    this.backBtn.disabled = !canStepBack;

    this.cravingVal.textContent = `${metrics.craving}%`;
    this.cravingBar.style.width = `${metrics.craving}%`;
    this.clarityVal.textContent = `${metrics.clarity}%`;
    this.clarityBar.style.width = `${metrics.clarity}%`;
    this.calmVal.textContent = `${metrics.calm}%`;
    this.calmBar.style.width = `${metrics.calm}%`;

    // 3. Bula de context / gând automat
    if (beat.thoughtBubble) {
      this.thoughtBubble.textContent = beat.thoughtBubble;
      this.thoughtBubble.hidden = false;
    } else {
      this.thoughtBubble.hidden = true;
    }

    // 4. Vorbitor + caseta frosted-glass
    const style = SPEAKER_STYLES[beat.speaker];
    this.speakerName.textContent = style.displayName;
    this.speakerName.className = `vn-speaker-name ${style.accentClass}`;
    this.dialogueBox.dataset.speaker = beat.speaker.toLowerCase();

    // Ascundem alegerile până termină typewriter-ul (sau la tap instant)
    this.choicesOverlay.hidden = true;
    this.choicesOverlay.replaceChildren();
    this.continueIndicator.hidden = true;

    this.typewriter.play(beat.text, () => {
      this.onDialogueRevealed(beat);
    });
  }

  private onDialogueRevealed(beat: IStoryBeatDTO): void {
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

  private renderChoicesIfNeeded(beat: IStoryBeatDTO): void {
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

  private bindEvents(): void {
    // Tap pe caseta de dialog: termină efectul typewriter sau avansează povestea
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

  private require<T extends HTMLElement>(selector: string): T {
    const el = this.root.querySelector<T>(selector);
    if (!el) throw new Error(`VisualNovelStageView: selector "${selector}" negăsit.`);
    return el;
  }
}
