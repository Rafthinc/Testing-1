// Compiled from src/models/ThoughtEntry.ts
export class ThoughtEntry {
  id;
  createdAt;
  emotionId;
  intensity;
  bodySensations;
  situation;
  thoughtForm;
  selectedQuestion;
  automaticThought;
  behavior;

  constructor(dto) {
    if (!dto.situation.trim() || !dto.automaticThought.trim()) {
      throw new Error('ThoughtEntry: situația și gândul automat sunt obligatorii.');
    }
    this.id = dto.id || `entry-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    this.createdAt = dto.createdAt || new Date().toISOString();
    this.emotionId = dto.emotionId;
    this.intensity = Math.max(1, Math.min(10, Math.round(dto.intensity)));
    this.bodySensations = Object.freeze([...dto.bodySensations]);
    this.situation = dto.situation.trim();
    this.thoughtForm = dto.thoughtForm;
    this.selectedQuestion = dto.selectedQuestion.trim();
    this.automaticThought = dto.automaticThought.trim();
    this.behavior = dto.behavior.trim();
    Object.freeze(this);
  }

  toDTO() {
    return {
      id: this.id,
      createdAt: this.createdAt,
      emotionId: this.emotionId,
      intensity: this.intensity,
      bodySensations: [...this.bodySensations],
      situation: this.situation,
      thoughtForm: this.thoughtForm,
      selectedQuestion: this.selectedQuestion,
      automaticThought: this.automaticThought,
      behavior: this.behavior,
    };
  }
}
