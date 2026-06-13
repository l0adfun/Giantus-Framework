import { Rect } from "../math/Rect.js";

export interface AnimationFrame {
  source: Rect;
  durationSeconds?: number;
}

export interface AnimationClipOptions {
  name: string;
  frames: AnimationFrame[];
  frameDurationSeconds?: number;
  loop?: boolean;
}

export class AnimationClip {
  readonly name: string;
  readonly frames: AnimationFrame[];
  readonly frameDurationSeconds: number;
  readonly loop: boolean;

  constructor(options: AnimationClipOptions) {
    if (options.frames.length === 0) {
      throw new Error("AnimationClip requires at least one frame.");
    }
    this.name = options.name;
    this.frames = options.frames;
    this.frameDurationSeconds = options.frameDurationSeconds ?? 1 / 12;
    this.loop = options.loop ?? true;
  }

  static fromGrid(
    name: string,
    frameWidth: number,
    frameHeight: number,
    frameCount: number,
    options: { columns?: number; startIndex?: number; frameDurationSeconds?: number; loop?: boolean } = {}
  ): AnimationClip {
    const columns = options.columns ?? frameCount;
    const startIndex = options.startIndex ?? 0;
    const frames: AnimationFrame[] = [];
    for (let index = 0; index < frameCount; index += 1) {
      const gridIndex = startIndex + index;
      frames.push({
        source: new Rect((gridIndex % columns) * frameWidth, Math.floor(gridIndex / columns) * frameHeight, frameWidth, frameHeight)
      });
    }
    const clipOptions: AnimationClipOptions = { name, frames };
    if (options.frameDurationSeconds !== undefined) {
      clipOptions.frameDurationSeconds = options.frameDurationSeconds;
    }
    if (options.loop !== undefined) {
      clipOptions.loop = options.loop;
    }
    return new AnimationClip(clipOptions);
  }
}
