// Compiled from src/models/CravingMetrics.ts
export class CravingMetrics {
  _craving;
  _clarity;
  _calm;

  constructor(craving = 82, clarity = 25, calm = 35) {
    this._craving = CravingMetrics.clamp(craving);
    this._clarity = CravingMetrics.clamp(clarity);
    this._calm = CravingMetrics.clamp(calm);
    Object.freeze(this);
  }

  get craving() {
    return this._craving;
  }

  get clarity() {
    return this._clarity;
  }

  get calm() {
    return this._calm;
  }

  apply(delta) {
    if (!delta) return this;
    return new CravingMetrics(
      this._craving + (delta.craving ?? 0),
      this._clarity + (delta.clarity ?? 0),
      this._calm + (delta.calm ?? 0)
    );
  }

  toSnapshot() {
    return Object.freeze({
      craving: this._craving,
      clarity: this._clarity,
      calm: this._calm,
    });
  }

  static clamp(value) {
    return Math.max(0, Math.min(100, Math.round(value)));
  }
}
