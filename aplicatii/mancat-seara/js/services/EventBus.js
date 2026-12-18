/**
 * @fileoverview EventBus Pub/Sub decuplat (similar cu C# `event EventHandler<T>`).
 */

export class EventBus {
  /** @type {Map<string, Set<Function>>} */
  #listeners = new Map();

  /**
   * @param {string} eventName
   * @param {(payload?: any) => void} handler
   * @returns {() => void}
   */
  on(eventName, handler) {
    if (!this.#listeners.has(eventName)) {
      this.#listeners.set(eventName, new Set());
    }
    this.#listeners.get(eventName).add(handler);
    return () => this.off(eventName, handler);
  }

  /**
   * @param {string} eventName
   * @param {(payload?: any) => void} handler
   */
  off(eventName, handler) {
    const set = this.#listeners.get(eventName);
    if (!set) return;
    set.delete(handler);
    if (set.size === 0) this.#listeners.delete(eventName);
  }

  /**
   * @param {string} eventName
   * @param {any} [payload]
   */
  emit(eventName, payload) {
    const set = this.#listeners.get(eventName);
    if (!set) return;
    for (const fn of set) {
      try {
        fn(payload);
      } catch (err) {
        console.error(`[EventBus] Eroare în "${eventName}":`, err);
      }
    }
  }
}
