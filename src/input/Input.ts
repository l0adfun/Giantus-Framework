import { Vector2 } from "../math/Vector2.js";

export type InputActionBinding = string | string[];

export interface InputActionMap {
  [action: string]: InputActionBinding;
}

export class Input {
  readonly pointer = new Vector2();
  readonly pointerDelta = new Vector2();
  pointerDown = false;

  readonly #target: HTMLElement;
  readonly #down = new Set<string>();
  readonly #pressed = new Set<string>();
  readonly #released = new Set<string>();
  readonly #actions = new Map<string, string[]>();
  #lastPointer = new Vector2();

  constructor(target: HTMLElement, actions: InputActionMap = {}) {
    this.#target = target;
    this.#target.tabIndex = this.#target.tabIndex || 0;
    this.bindActions(actions);
    window.addEventListener("keydown", this.#onKeyDown);
    window.addEventListener("keyup", this.#onKeyUp);
    this.#target.addEventListener("pointermove", this.#onPointerMove);
    this.#target.addEventListener("pointerdown", this.#onPointerDown);
    this.#target.addEventListener("pointerup", this.#onPointerUp);
    this.#target.addEventListener("pointerleave", this.#onPointerUp);
  }

  bindActions(actions: InputActionMap): void {
    for (const [action, binding] of Object.entries(actions)) {
      this.#actions.set(action, Array.isArray(binding) ? binding : [binding]);
    }
  }

  dispose(): void {
    window.removeEventListener("keydown", this.#onKeyDown);
    window.removeEventListener("keyup", this.#onKeyUp);
    this.#target.removeEventListener("pointermove", this.#onPointerMove);
    this.#target.removeEventListener("pointerdown", this.#onPointerDown);
    this.#target.removeEventListener("pointerup", this.#onPointerUp);
    this.#target.removeEventListener("pointerleave", this.#onPointerUp);
  }

  update(): void {
    this.pointerDelta.copy(this.pointer).subtract(this.#lastPointer);
    this.#lastPointer.copy(this.pointer);
  }

  endFrame(): void {
    this.#pressed.clear();
    this.#released.clear();
  }

  isDown(code: string): boolean {
    return this.#down.has(code);
  }

  wasPressed(code: string): boolean {
    return this.#pressed.has(code);
  }

  wasReleased(code: string): boolean {
    return this.#released.has(code);
  }

  actionDown(action: string): boolean {
    return this.#bindings(action).some((binding) => this.isDown(binding));
  }

  actionPressed(action: string): boolean {
    return this.#bindings(action).some((binding) => this.wasPressed(binding));
  }

  axis(negative: string, positive: string): number {
    return (this.actionDown(positive) ? 1 : 0) - (this.actionDown(negative) ? 1 : 0);
  }

  #bindings(action: string): string[] {
    return this.#actions.get(action) ?? [action];
  }

  readonly #onKeyDown = (event: KeyboardEvent): void => {
    if (!this.#down.has(event.code)) {
      this.#pressed.add(event.code);
    }
    this.#down.add(event.code);
  };

  readonly #onKeyUp = (event: KeyboardEvent): void => {
    this.#down.delete(event.code);
    this.#released.add(event.code);
  };

  readonly #onPointerMove = (event: PointerEvent): void => {
    const rect = this.#target.getBoundingClientRect();
    this.pointer.set(event.clientX - rect.left, event.clientY - rect.top);
  };

  readonly #onPointerDown = (event: PointerEvent): void => {
    this.pointerDown = true;
    this.#down.add(`Pointer${event.button}`);
    this.#pressed.add(`Pointer${event.button}`);
  };

  readonly #onPointerUp = (event: PointerEvent): void => {
    this.pointerDown = false;
    this.#down.delete(`Pointer${event.button}`);
    this.#released.add(`Pointer${event.button}`);
  };
}
