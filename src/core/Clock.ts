export interface ClockSnapshot {
  deltaSeconds: number;
  elapsedSeconds: number;
  frame: number;
  fps: number;
  rawDeltaSeconds: number;
}

export interface ClockOptions {
  maxDeltaSeconds?: number;
  timeScale?: number;
}

export class Clock {
  #lastTime = 0;
  #elapsedSeconds = 0;
  #frame = 0;
  #fpsAccumulator = 0;
  #fpsFrames = 0;
  #fps = 0;

  maxDeltaSeconds: number;
  timeScale: number;

  constructor(options: ClockOptions = {}) {
    this.maxDeltaSeconds = options.maxDeltaSeconds ?? 1 / 12;
    this.timeScale = options.timeScale ?? 1;
  }

  reset(now = performance.now()): void {
    this.#lastTime = now;
    this.#elapsedSeconds = 0;
    this.#frame = 0;
    this.#fpsAccumulator = 0;
    this.#fpsFrames = 0;
    this.#fps = 0;
  }

  tick(now = performance.now()): ClockSnapshot {
    if (this.#lastTime === 0) {
      this.#lastTime = now;
    }

    const rawDeltaSeconds = Math.max(0, (now - this.#lastTime) / 1000);
    const deltaSeconds = Math.min(rawDeltaSeconds, this.maxDeltaSeconds) * this.timeScale;
    this.#lastTime = now;
    this.#elapsedSeconds += deltaSeconds;
    this.#frame += 1;

    this.#fpsAccumulator += rawDeltaSeconds;
    this.#fpsFrames += 1;
    if (this.#fpsAccumulator >= 0.25) {
      this.#fps = this.#fpsFrames / this.#fpsAccumulator;
      this.#fpsAccumulator = 0;
      this.#fpsFrames = 0;
    }

    return {
      deltaSeconds,
      elapsedSeconds: this.#elapsedSeconds,
      frame: this.#frame,
      fps: this.#fps,
      rawDeltaSeconds
    };
  }
}
