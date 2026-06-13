import { Component } from "../core/Component.js";
import { Vector2 } from "../math/Vector2.js";

export type BodyType = "static" | "dynamic" | "kinematic";

export interface Body2DOptions {
  type?: BodyType;
  velocity?: Vector2;
  acceleration?: Vector2;
  gravityScale?: number;
  drag?: number;
  mass?: number;
}

export class Body2D extends Component {
  type: BodyType;
  readonly velocity: Vector2;
  readonly acceleration: Vector2;
  gravityScale: number;
  drag: number;
  mass: number;
  grounded = false;

  constructor(options: Body2DOptions = {}) {
    super();
    this.type = options.type ?? "dynamic";
    this.velocity = options.velocity?.clone() ?? new Vector2();
    this.acceleration = options.acceleration?.clone() ?? new Vector2();
    this.gravityScale = options.gravityScale ?? 1;
    this.drag = options.drag ?? 0;
    this.mass = options.mass ?? 1;
  }

  applyImpulse(impulse: Vector2): void {
    if (this.type !== "dynamic") {
      return;
    }
    this.velocity.add(impulse.clone().scale(1 / this.mass));
  }

  integrate(deltaSeconds: number, gravity: Vector2): void {
    if (!this.entity || this.type === "static") {
      return;
    }
    if (this.type === "dynamic") {
      this.velocity.add(gravity.clone().scale(this.gravityScale * deltaSeconds));
      this.velocity.add(this.acceleration.clone().scale(deltaSeconds));
      if (this.drag > 0) {
        const damping = Math.max(0, 1 - this.drag * deltaSeconds);
        this.velocity.scale(damping);
      }
    }
    this.entity.position.add(this.velocity.clone().scale(deltaSeconds));
    this.acceleration.set(0, 0);
  }
}
