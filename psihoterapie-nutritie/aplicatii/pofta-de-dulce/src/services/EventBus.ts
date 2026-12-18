/**
 * EventBus generic strict tipizat (echivalent C# `event EventHandler<TEventArgs>`).
 */

export type EventHandler<TPayload> = (payload: TPayload) => void;

export class EventBus<TEventMap extends object> {
  private readonly listeners = new Map<keyof TEventMap, Set<EventHandler<unknown>>>();

  public on<K extends keyof TEventMap>(
    eventName: K,
    handler: EventHandler<TEventMap[K]>
  ): () => void {
    let bucket = this.listeners.get(eventName);
    if (!bucket) {
      bucket = new Set();
      this.listeners.set(eventName, bucket);
    }
    bucket.add(handler as EventHandler<unknown>);
    return () => this.off(eventName, handler);
  }

  public off<K extends keyof TEventMap>(
    eventName: K,
    handler: EventHandler<TEventMap[K]>
  ): void {
    const bucket = this.listeners.get(eventName);
    if (!bucket) return;
    bucket.delete(handler as EventHandler<unknown>);
    if (bucket.size === 0) {
      this.listeners.delete(eventName);
    }
  }

  public emit<K extends keyof TEventMap>(eventName: K, payload: TEventMap[K]): void {
    const bucket = this.listeners.get(eventName);
    if (!bucket) return;
    for (const fn of bucket) {
      try {
        (fn as EventHandler<TEventMap[K]>)(payload);
      } catch (error) {
        console.error(`[EventBus] Eroare în "${String(eventName)}":`, error);
      }
    }
  }
}
