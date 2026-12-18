/**
 * @fileoverview Persistență locală pentru finalurile descoperite și pașii protocolului explorați.
 */

export class StorageService {
  /** @type {string} */
  #prefix;

  /**
   * @param {string} [prefix='cbt_sim_evening_']
   */
  constructor(prefix = 'cbt_sim_evening_') {
    this.#prefix = prefix;
  }

  /**
   * @template T
   * @param {string} key
   * @param {T} fallback
   * @returns {T}
   */
  #read(key, fallback) {
    try {
      const raw = window.localStorage.getItem(`${this.#prefix}${key}`);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  /**
   * @param {string} key
   * @param {any} value
   */
  #write(key, value) {
    try {
      window.localStorage.setItem(`${this.#prefix}${key}`, JSON.stringify(value));
    } catch {
      // Ignoră în mod silențios în modul incognito restrictiv
    }
  }

  /**
   * @returns {string[]} Lista ID-urilor de finaluri descoperite de utilizator
   */
  getDiscoveredEndings() {
    const items = this.#read('discovered_endings', []);
    return Array.isArray(items) ? items : [];
  }

  /**
   * Marchează un final ca explorat.
   * @param {string} endingType
   * @returns {string[]}
   */
  markEndingDiscovered(endingType) {
    const set = new Set(this.getDiscoveredEndings());
    set.add(endingType);
    const updated = Array.from(set);
    this.#write('discovered_endings', updated);
    return updated;
  }

  /**
   * @returns {boolean}
   */
  getShowClinicalHints() {
    return Boolean(this.#read('show_hints', true));
  }

  /**
   * @param {boolean} enabled
   */
  saveShowClinicalHints(enabled) {
    this.#write('show_hints', Boolean(enabled));
  }
}
