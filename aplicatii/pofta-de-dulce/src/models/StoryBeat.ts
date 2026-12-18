/**
 * Entitate imutabilă pentru un „beat” (cadru de dialog) din Visual Novel.
 */

import { SceneId, SpeakerId } from '../enums/StoryEnums.js';
import { IChoice, IEndingInfo, IStoryBeatDTO } from '../interfaces/StoryTypes.js';

export class StoryBeat implements IStoryBeatDTO {
  public readonly id: string;
  public readonly chapter: string;
  public readonly time: string;
  public readonly scene: SceneId;
  public readonly speaker: SpeakerId;
  public readonly text: string;
  public readonly thoughtBubble?: string;
  public readonly nextBeatId?: string;
  public readonly choices?: readonly IChoice[];
  public readonly ending?: IEndingInfo;

  public constructor(dto: IStoryBeatDTO) {
    if (!dto.id || !dto.text) {
      throw new Error(`StoryBeat invalid: id="${dto.id}"`);
    }

    this.id = dto.id;
    this.chapter = dto.chapter;
    this.time = dto.time;
    this.scene = dto.scene;
    this.speaker = dto.speaker;
    this.text = dto.text.trim();
    this.thoughtBubble = dto.thoughtBubble?.trim();
    this.nextBeatId = dto.nextBeatId;
    this.choices = dto.choices ? Object.freeze(dto.choices.map((c) => Object.freeze({ ...c }))) : undefined;
    this.ending = dto.ending ? Object.freeze({ ...dto.ending }) : undefined;

    Object.freeze(this);
  }

  public get hasChoices(): boolean {
    return Array.isArray(this.choices) && this.choices.length > 0;
  }

  public get isLinear(): boolean {
    return !this.hasChoices && Boolean(this.nextBeatId);
  }

  public get isEnding(): boolean {
    return Boolean(this.ending);
  }
}
