import { Component } from "../core/Component.js";
import { Rect } from "../math/Rect.js";
import { Vector2 } from "../math/Vector2.js";

export interface Collision {
  self: Collider2D;
  other: Collider2D;
  normal: Vector2;
  depth: number;
}

export interface Collider2DOptions {
  width: number;
  height: number;
  offset?: Vector2;
  isTrigger?: boolean;
  layer?: string;
  mask?: string[];
}

export class Collider2D extends Component {
  width: number;
  height: number;
  readonly offset: Vector2;
  isTrigger: boolean;
  layer: string;
  mask: string[];
  collisions: Collision[] = [];

  constructor(options: Collider2DOptions) {
    super();
    this.width = options.width;
    this.height = options.height;
    this.offset = options.offset?.clone() ?? new Vector2();
    this.isTrigger = options.isTrigger ?? false;
    this.layer = options.layer ?? "default";
    this.mask = options.mask ?? ["default"];
  }

  bounds(): Rect {
    const entity = this.entity;
    if (!entity) {
      return new Rect(this.offset.x, this.offset.y, this.width, this.height);
    }
    return new Rect(entity.position.x + this.offset.x, entity.position.y + this.offset.y, this.width, this.height);
  }

  canCollideWith(other: Collider2D): boolean {
    return this.mask.includes(other.layer) || other.mask.includes(this.layer);
  }
}
