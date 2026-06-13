import { Component } from "../core/Component.js";
import { SpriteRenderer } from "../rendering/SpriteRenderer.js";
import { AnimationClip } from "./AnimationClip.js";

export class Animator extends Component {
  readonly clips = new Map<string, AnimationClip>();
  current: AnimationClip | null = null;
  speed = 1;

  #time = 0;
  #frameIndex = 0;

  addClip(clip: AnimationClip): this {
    this.clips.set(clip.name, clip);
    if (!this.current) {
      this.play(clip.name);
    }
    return this;
  }

  play(name: string, restart = false): void {
    const clip = this.clips.get(name);
    if (!clip) {
      throw new Error(`Animation clip "${name}" does not exist.`);
    }
    if (this.current !== clip || restart) {
      this.current = clip;
      this.#time = 0;
      this.#frameIndex = 0;
      this.#applyFrame();
    }
  }

  override update(deltaSeconds: number): void {
    if (!this.current) {
      return;
    }
    this.#time += deltaSeconds * this.speed;
    const frame = this.current.frames[this.#frameIndex]!;
    const frameDuration = frame.durationSeconds ?? this.current.frameDurationSeconds;
    if (this.#time >= frameDuration) {
      this.#time -= frameDuration;
      this.#frameIndex += 1;
      if (this.#frameIndex >= this.current.frames.length) {
        this.#frameIndex = this.current.loop ? 0 : this.current.frames.length - 1;
      }
      this.#applyFrame();
    }
  }

  #applyFrame(): void {
    if (!this.entity || !this.current) {
      return;
    }
    const sprite = this.entity.get(SpriteRenderer);
    if (sprite) {
      const frame = this.current.frames[this.#frameIndex]!;
      sprite.source = frame.source;
      sprite.width = frame.source.width;
      sprite.height = frame.source.height;
    }
  }
}
