/**
 * @fileoverview EventBus tip Pub/Sub pentru decuplarea componentelor.
 * Echivalent C#: `event EventHandler<T>` sau MediatR notifications.
 */

export class EventBus {
  /** @type {Map<string, Set<Function>>} */
  #listeners = new Map();

  /**
   * Abonează un handler la un eveniment.
   * Returnează o funcție de dezabonare (analog `IDisposable` în C#).
   * @param {string} eventName
   * @param {(payload?: any) => void} handler
   * @returns {() => void}
   */
  on(eventName, handler) {
    if (typeof handler !== 'function') {
      throw new TypeError('EventBus.on: handler-ul trebuie să fie o funcție.');
    }

    if (!this.#listeners.has(eventName)) {
      this.#listeners.set(eventName, new Set());
    }

    const subscribers = this.#listeners.get(eventName);
    subscribers.add(handler);

    return () => this.off(eventName, handler);
  }

  /**
   * Dezabonează un handler de la un eveniment.
   * @param {string} eventName
   * @param {(payload?: any) => void} handler
   */
  off(eventName, handler) {
    const subscribers = this.#listeners.get(eventName);
    if (!subscribers) return;

    subscribers.delete(handler);
    if (subscribers.size === 0) {
      this.#listeners.delete(eventName);
    }
  }

  /**
   * Publică un eveniment către toți abonații.
   * @param {string} eventName
   * @param {any} [payload]
   */
  emit(eventName, payload) {
    const subscribers = this.#listeners.get(eventName);
    if (!subscribers) return;

    for (const handler of subscribers) {
      try {
        handler(payload);
      } catch (error) {
        console.error(`[EventBus] Eroare în handler-ul pentru "${eventName}":`, error);
      }
    }
  }

  /**
   * Elimină toți abonații (util la reset / teardown).
   */
  clear() {
    this.#listeners.clear();
  }
}
