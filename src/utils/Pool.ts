export type Factory<T> = () => T;
export type Resetter<T> = (item: T) => void;

export class Pool<T> {
  readonly #available: T[] = [];

  constructor(
    private readonly factory: Factory<T>,
    private readonly resetter: Resetter<T> = () => undefined,
    initialSize = 0
  ) {
    for (let index = 0; index < initialSize; index += 1) {
      this.#available.push(this.factory());
    }
  }

  get size(): number {
    return this.#available.length;
  }

  acquire(): T {
    return this.#available.pop() ?? this.factory();
  }

  release(item: T): void {
    this.resetter(item);
    this.#available.push(item);
  }

  clear(): void {
    this.#available.length = 0;
  }
}
