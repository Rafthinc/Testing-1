/**
 * Value Object imutabil pentru indicatorii emoționali/cognitivi (0–100).
 * Folosește `private readonly` exact ca în C#.
 */

import { IMeterDelta, IMetricsSnapshot } from '../interfaces/StoryTypes.js';

export class CravingMetrics implements IMetricsSnapshot {
  private readonly _craving: number;
  private readonly _clarity: number;
  private readonly _calm: number;

  public constructor(craving = 82, clarity = 25, calm = 35) {
    this._craving = CravingMetrics.clamp(craving);
    this._clarity = CravingMetrics.clamp(clarity);
    this._calm = CravingMetrics.clamp(calm);
    Object.freeze(this);
  }

  public get craving(): number {
    return this._craving;
  }

  public get clarity(): number {
    return this._clarity;
  }

  public get calm(): number {
    return this._calm;
  }

  /**
   * Returnează o nouă instanță imutabilă după aplicarea variațiilor (analog C# `with`).
   */
  public apply(delta?: IMeterDelta): CravingMetrics {
    if (!delta) return this;
    return new CravingMetrics(
      this._craving + (delta.craving ?? 0),
      this._clarity + (delta.clarity ?? 0),
      this._calm + (delta.calm ?? 0)
    );
  }

  public toSnapshot(): IMetricsSnapshot {
    return Object.freeze({
      craving: this._craving,
      clarity: this._clarity,
      calm: this._calm,
    });
  }

  private static clamp(value: number): number {
    return Math.max(0, Math.min(100, Math.round(value)));
  }
}
