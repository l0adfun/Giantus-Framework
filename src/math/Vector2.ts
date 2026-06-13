import type { PointLike } from "../utils/Types.js";

export class Vector2 implements PointLike {
  static readonly zero = Object.freeze(new Vector2(0, 0));
  static readonly one = Object.freeze(new Vector2(1, 1));
  static readonly up = Object.freeze(new Vector2(0, -1));
  static readonly down = Object.freeze(new Vector2(0, 1));
  static readonly left = Object.freeze(new Vector2(-1, 0));
  static readonly right = Object.freeze(new Vector2(1, 0));

  constructor(public x = 0, public y = 0) {}

  static from(value: PointLike): Vector2 {
    return new Vector2(value.x, value.y);
  }

  static add(a: PointLike, b: PointLike): Vector2 {
    return new Vector2(a.x + b.x, a.y + b.y);
  }

  static subtract(a: PointLike, b: PointLike): Vector2 {
    return new Vector2(a.x - b.x, a.y - b.y);
  }

  static dot(a: PointLike, b: PointLike): number {
    return a.x * b.x + a.y * b.y;
  }

  static distance(a: PointLike, b: PointLike): number {
    return Math.hypot(a.x - b.x, a.y - b.y);
  }

  static lerp(a: PointLike, b: PointLike, alpha: number): Vector2 {
    return new Vector2(a.x + (b.x - a.x) * alpha, a.y + (b.y - a.y) * alpha);
  }

  clone(): Vector2 {
    return new Vector2(this.x, this.y);
  }

  set(x: number, y: number): this {
    this.x = x;
    this.y = y;
    return this;
  }

  copy(value: PointLike): this {
    this.x = value.x;
    this.y = value.y;
    return this;
  }

  add(value: PointLike): this {
    this.x += value.x;
    this.y += value.y;
    return this;
  }

  subtract(value: PointLike): this {
    this.x -= value.x;
    this.y -= value.y;
    return this;
  }

  scale(scalar: number): this {
    this.x *= scalar;
    this.y *= scalar;
    return this;
  }

  multiply(value: PointLike): this {
    this.x *= value.x;
    this.y *= value.y;
    return this;
  }

  get magnitude(): number {
    return Math.hypot(this.x, this.y);
  }

  get magnitudeSquared(): number {
    return this.x * this.x + this.y * this.y;
  }

  normalize(): this {
    const length = this.magnitude;
    if (length > Number.EPSILON) {
      this.x /= length;
      this.y /= length;
    }
    return this;
  }

  normalized(): Vector2 {
    return this.clone().normalize();
  }

  clampMagnitude(maxLength: number): this {
    const squared = this.magnitudeSquared;
    const maxSquared = maxLength * maxLength;
    if (squared > maxSquared) {
      this.normalize().scale(maxLength);
    }
    return this;
  }

  rotate(radians: number): this {
    const cosine = Math.cos(radians);
    const sine = Math.sin(radians);
    const nextX = this.x * cosine - this.y * sine;
    const nextY = this.x * sine + this.y * cosine;
    this.x = nextX;
    this.y = nextY;
    return this;
  }

  angle(): number {
    return Math.atan2(this.y, this.x);
  }

  equals(value: PointLike, epsilon = 0.000001): boolean {
    return Math.abs(this.x - value.x) <= epsilon && Math.abs(this.y - value.y) <= epsilon;
  }

  toArray(): [number, number] {
    return [this.x, this.y];
  }
}
