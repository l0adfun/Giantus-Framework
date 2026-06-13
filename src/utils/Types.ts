export type Constructor<T = object> = new (...args: never[]) => T;

export type Nullable<T> = T | null;

export interface Disposable {
  dispose(): void;
}

export interface Size {
  width: number;
  height: number;
}

export interface PointLike {
  x: number;
  y: number;
}

export interface Updatable {
  update(deltaSeconds: number): void;
}

export interface Renderable {
  render(context: CanvasRenderingContext2D): void;
}

export function assertNever(value: never, message = "Unhandled value"): never {
  throw new Error(`${message}: ${String(value)}`);
}
