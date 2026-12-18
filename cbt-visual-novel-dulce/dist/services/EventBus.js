// Compiled from src/services/EventBus.ts
export class EventBus {
  listeners = new Map();

  on(eventName, handler) {
    let bucket = this.listeners.get(eventName);
    if (!bucket) {
      bucket = new Set();
      this.listeners.set(eventName, bucket);
    }
    bucket.add(handler);
    return () => this.off(eventName, handler);
  }

  off(eventName, handler) {
    const bucket = this.listeners.get(eventName);
    if (!bucket) return;
    bucket.delete(handler);
    if (bucket.size === 0) this.listeners.delete(eventName);
  }

  emit(eventName, payload) {
    const bucket = this.listeners.get(eventName);
    if (!bucket) return;
    for (const fn of bucket) {
      try {
        fn(payload);
      } catch (error) {
        console.error(`[EventBus] Eroare în "${String(eventName)}":`, error);
      }
    }
  }
}
