/**
 * @fileoverview Value Object imutabil pentru indicatorii clinici din simulare (0–100).
 * Echivalent C#: `public readonly record struct MeterState(int Craving, int Clarity, int Balance)`
 */

export class MeterState {
  /** @type {number} */
  #craving;
  /** @type {number} */
  #clarity;
  /** @type {number} */
  #balance;

  /**
   * @param {{ craving?: number, clarity?: number, balance?: number }} [values]
   */
  constructor({ craving = 78, clarity = 30, balance = 40 } = {}) {
    this.#craving = MeterState.#clamp(craving);
    this.#clarity = MeterState.#clamp(clarity);
    this.#balance = MeterState.#clamp(balance);
    Object.freeze(this);
  }

  /** @returns {number} Intensitatea impulsului alimentar (mai mic = mai bine) */
  get craving() {
    return this.#craving;
  }

  /** @returns {number} Claritate cognitivă CBT (mai mare = mai bine) */
  get clarity() {
    return this.#clarity;
  }

  /** @returns {number} Echilibru emoțional & nutrițional (mai mare = mai bine) */
  get balance() {
    return this.#balance;
  }

  /**
   * Returnează o nouă instanță imutabilă după aplicarea variațiilor (pattern `with` din C#).
   * @param {{ craving?: number, clarity?: number, balance?: number }} [delta]
   * @returns {MeterState}
   */
  applyDelta(delta = {}) {
    return new MeterState({
      craving: this.#craving + (delta.craving ?? 0),
      clarity: this.#clarity + (delta.clarity ?? 0),
      balance: this.#balance + (delta.balance ?? 0),
    });
  }

  /**
   * @param {number} value
   * @returns {number}
   */
  static #clamp(value) {
    return Math.max(0, Math.min(100, Math.round(value)));
  }
}
