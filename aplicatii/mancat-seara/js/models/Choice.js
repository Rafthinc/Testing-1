/**
 * @fileoverview Model imutabil pentru o opțiune de decizie într-o scenă Visual Novel CBT.
 */

/**
 * @typedef {Object} ChoiceDTO
 * @property {string} id
 * @property {string} label
 * @property {string} nextNodeId
 * @property {{ craving?: number, clarity?: number, balance?: number }} [delta]
 * @property {string} [cbtTag]
 * @property {string | null} [unlockStepId]
 */

export class Choice {
  /** @type {string} */
  #id;
  /** @type {string} */
  #label;
  /** @type {string} */
  #nextNodeId;
  /** @type {Readonly<{ craving: number, clarity: number, balance: number }>} */
  #delta;
  /** @type {string} */
  #cbtTag;
  /** @type {string | null} */
  #unlockStepId;

  /**
   * @param {ChoiceDTO} dto
   */
  constructor({ id, label, nextNodeId, delta = {}, cbtTag = '', unlockStepId = null }) {
    if (!id || !label || !nextNodeId) {
      throw new Error(`Choice invalid: id="${id}", nextNodeId="${nextNodeId}".`);
    }

    this.#id = id;
    this.#label = label.trim();
    this.#nextNodeId = nextNodeId;
    this.#delta = Object.freeze({
      craving: delta.craving ?? 0,
      clarity: delta.clarity ?? 0,
      balance: delta.balance ?? 0,
    });
    this.#cbtTag = cbtTag.trim();
    this.#unlockStepId = unlockStepId;

    Object.freeze(this);
  }

  /** @returns {string} */
  get id() {
    return this.#id;
  }

  /** @returns {string} */
  get label() {
    return this.#label;
  }

  /** @returns {string} */
  get nextNodeId() {
    return this.#nextNodeId;
  }

  /** @returns {Readonly<{ craving: number, clarity: number, balance: number }>} */
  get delta() {
    return this.#delta;
  }

  /** @returns {string} */
  get cbtTag() {
    return this.#cbtTag;
  }

  /** @returns {string | null} */
  get unlockStepId() {
    return this.#unlockStepId;
  }
}
