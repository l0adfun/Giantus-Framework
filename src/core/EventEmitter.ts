export type EventMap = object;
export type EventHandler<T> = (event: T) => void;

export class EventEmitter<TEvents extends EventMap = EventMap> {
  readonly #handlers = new Map<keyof TEvents, Set<EventHandler<TEvents[keyof TEvents]>>>();

  on<TKey extends keyof TEvents>(type: TKey, handler: EventHandler<TEvents[TKey]>): () => void {
    const handlers = this.#handlers.get(type) ?? new Set<EventHandler<TEvents[keyof TEvents]>>();
    handlers.add(handler as EventHandler<TEvents[keyof TEvents]>);
    this.#handlers.set(type, handlers);
    return () => this.off(type, handler);
  }

  once<TKey extends keyof TEvents>(type: TKey, handler: EventHandler<TEvents[TKey]>): () => void {
    const unsubscribe = this.on(type, (event) => {
      unsubscribe();
      handler(event);
    });
    return unsubscribe;
  }

  off<TKey extends keyof TEvents>(type: TKey, handler: EventHandler<TEvents[TKey]>): void {
    this.#handlers.get(type)?.delete(handler as EventHandler<TEvents[keyof TEvents]>);
  }

  emit<TKey extends keyof TEvents>(type: TKey, event: TEvents[TKey]): void {
    const handlers = this.#handlers.get(type);
    if (!handlers) {
      return;
    }

    for (const handler of [...handlers]) {
      handler(event);
    }
  }

  clear(): void {
    this.#handlers.clear();
  }
}
