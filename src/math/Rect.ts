import type { PointLike } from "../utils/Types.js";

export class Rect {
  constructor(
    public x = 0,
    public y = 0,
    public width = 0,
    public height = 0
  ) {}

  static fromBounds(left: number, top: number, right: number, bottom: number): Rect {
    return new Rect(left, top, right - left, bottom - top);
  }

  get left(): number {
    return this.x;
  }

  get right(): number {
    return this.x + this.width;
  }

  get top(): number {
    return this.y;
  }

  get bottom(): number {
    return this.y + this.height;
  }

  get center(): PointLike {
    return { x: this.x + this.width / 2, y: this.y + this.height / 2 };
  }

  clone(): Rect {
    return new Rect(this.x, this.y, this.width, this.height);
  }

  set(x: number, y: number, width: number, height: number): this {
    this.x = x;
    this.y = y;
    this.width = width;
    this.height = height;
    return this;
  }

  contains(point: PointLike): boolean {
    return point.x >= this.left && point.x <= this.right && point.y >= this.top && point.y <= this.bottom;
  }

  intersects(other: Rect): boolean {
    return this.left < other.right && this.right > other.left && this.top < other.bottom && this.bottom > other.top;
  }

  intersection(other: Rect): Rect | null {
    const left = Math.max(this.left, other.left);
    const right = Math.min(this.right, other.right);
    const top = Math.max(this.top, other.top);
    const bottom = Math.min(this.bottom, other.bottom);
    if (right <= left || bottom <= top) {
      return null;
    }
    return Rect.fromBounds(left, top, right, bottom);
  }

  expanded(amount: number): Rect {
    return new Rect(this.x - amount, this.y - amount, this.width + amount * 2, this.height + amount * 2);
  }
}
