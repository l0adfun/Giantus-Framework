import { Easing, type EasingFunction } from "../math/Easing.js";

export interface TweenOptions<TTarget extends object> {
  target: TTarget;
  to: Partial<Record<keyof TTarget, number>>;
  durationSeconds: number;
  easing?: EasingFunction;
  onComplete?: () => void;
}

export class Tween<TTarget extends object> {
  readonly target: TTarget;
  readonly to: Partial<Record<keyof TTarget, number>>;
  readonly from = new Map<keyof TTarget, number>();
  readonly durationSeconds: number;
  readonly easing: EasingFunction;
  onComplete: (() => void) | undefined;
  elapsedSeconds = 0;
  complete = false;

  constructor(options: TweenOptions<TTarget>) {
    this.target = options.target;
    this.to = options.to;
    this.durationSeconds = options.durationSeconds;
    this.easing = options.easing ?? Easing.linear;
    this.onComplete = options.onComplete;
    for (const key of Object.keys(options.to) as Array<keyof TTarget>) {
      const value = options.target[key];
      if (typeof value !== "number") {
        throw new Error(`Tween target property "${String(key)}" is not numeric.`);
      }
      this.from.set(key, value);
    }
  }

  update(deltaSeconds: number): void {
    if (this.complete) {
      return;
    }
    this.elapsedSeconds += deltaSeconds;
    const alpha = Math.min(1, this.elapsedSeconds / this.durationSeconds);
    const eased = this.easing(alpha);
    for (const [key, start] of this.from) {
      const end = this.to[key];
      if (typeof end === "number") {
        (this.target[key] as number) = start + (end - start) * eased;
      }
    }
    if (alpha >= 1) {
      this.complete = true;
      this.onComplete?.();
    }
  }
}

export class TweenGroup {
  readonly tweens = new Set<Tween<any>>();

  add<TTarget extends object>(tween: Tween<TTarget>): Tween<TTarget> {
    this.tweens.add(tween);
    return tween;
  }

  update(deltaSeconds: number): void {
    for (const tween of [...this.tweens]) {
      tween.update(deltaSeconds);
      if (tween.complete) {
        this.tweens.delete(tween);
      }
    }
  }

  clear(): void {
    this.tweens.clear();
  }
}
