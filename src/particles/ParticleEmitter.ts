import { Component } from "../core/Component.js";
import { Color } from "../math/Color.js";
import { Random } from "../math/Random.js";
import { Vector2 } from "../math/Vector2.js";

export interface Particle {
  position: Vector2;
  velocity: Vector2;
  age: number;
  lifetime: number;
  size: number;
  color: Color;
}

export interface ParticleEmitterOptions {
  rate?: number;
  burst?: number;
  lifetime?: [number, number];
  speed?: [number, number];
  spreadRadians?: number;
  directionRadians?: number;
  size?: [number, number];
  color?: Color;
  maxParticles?: number;
}

export class ParticleEmitter extends Component {
  readonly particles: Particle[] = [];
  readonly random = new Random(1337);
  rate: number;
  lifetime: [number, number];
  speed: [number, number];
  spreadRadians: number;
  directionRadians: number;
  size: [number, number];
  color: Color;
  maxParticles: number;
  emitting = true;
  #accumulator = 0;
  #initialBurst = 0;

  constructor(options: ParticleEmitterOptions = {}) {
    super();
    this.rate = options.rate ?? 30;
    this.lifetime = options.lifetime ?? [0.35, 0.9];
    this.speed = options.speed ?? [60, 220];
    this.spreadRadians = options.spreadRadians ?? Math.PI * 2;
    this.directionRadians = options.directionRadians ?? -Math.PI / 2;
    this.size = options.size ?? [2, 5];
    this.color = options.color?.clone() ?? new Color(255, 255, 255, 1);
    this.maxParticles = options.maxParticles ?? 500;
    this.#initialBurst = options.burst ?? 0;
  }

  override start(): void {
    if (this.#initialBurst > 0) {
      this.emit(this.#initialBurst);
      this.#initialBurst = 0;
    }
  }

  emit(count: number): void {
    if (!this.entity) {
      return;
    }
    for (let index = 0; index < count && this.particles.length < this.maxParticles; index += 1) {
      const angle = this.directionRadians + this.random.range(-this.spreadRadians / 2, this.spreadRadians / 2);
      const speed = this.random.range(this.speed[0], this.speed[1]);
      this.particles.push({
        position: new Vector2(),
        velocity: new Vector2(Math.cos(angle) * speed, Math.sin(angle) * speed),
        age: 0,
        lifetime: this.random.range(this.lifetime[0], this.lifetime[1]),
        size: this.random.range(this.size[0], this.size[1]),
        color: this.color.clone()
      });
    }
  }

  override update(deltaSeconds: number): void {
    if (this.emitting) {
      this.#accumulator += deltaSeconds * this.rate;
      const count = Math.floor(this.#accumulator);
      if (count > 0) {
        this.emit(count);
        this.#accumulator -= count;
      }
    }
    for (let index = this.particles.length - 1; index >= 0; index -= 1) {
      const particle = this.particles[index]!;
      particle.age += deltaSeconds;
      if (particle.age >= particle.lifetime) {
        this.particles.splice(index, 1);
        continue;
      }
      particle.position.add(particle.velocity.clone().scale(deltaSeconds));
    }
  }

  override render(context: CanvasRenderingContext2D): void {
    context.save();
    for (const particle of this.particles) {
      const alpha = 1 - particle.age / particle.lifetime;
      context.fillStyle = new Color(particle.color.r, particle.color.g, particle.color.b, particle.color.a * alpha).toCss();
      context.beginPath();
      context.arc(particle.position.x, particle.position.y, particle.size * alpha, 0, Math.PI * 2);
      context.fill();
    }
    context.restore();
  }
}
