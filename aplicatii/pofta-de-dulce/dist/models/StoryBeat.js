// Compiled from src/models/StoryBeat.ts
export class StoryBeat {
  id;
  chapter;
  time;
  scene;
  speaker;
  text;
  thoughtBubble;
  nextBeatId;
  choices;
  ending;

  constructor(dto) {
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

  get hasChoices() {
    return Array.isArray(this.choices) && this.choices.length > 0;
  }

  get isLinear() {
    return !this.hasChoices && Boolean(this.nextBeatId);
  }

  get isEnding() {
    return Boolean(this.ending);
  }
}
