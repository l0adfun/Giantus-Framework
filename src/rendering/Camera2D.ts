import { Rect } from "../math/Rect.js";
import { Vector2 } from "../math/Vector2.js";
import type { Size } from "../utils/Types.js";

export interface Camera2DOptions {
  position?: Vector2;
  zoom?: number;
  rotation?: number;
  viewport?: Size;
}

export class Camera2D {
  readonly position: Vector2;
  zoom: number;
  rotation: number;
  viewport: Size;

  constructor(options: Camera2DOptions = {}) {
    this.position = options.position?.clone() ?? new Vector2();
    this.zoom = options.zoom ?? 1;
    this.rotation = options.rotation ?? 0;
    this.viewport = options.viewport ?? { width: 1280, height: 720 };
  }

  apply(context: CanvasRenderingContext2D): void {
    context.translate(this.viewport.width / 2, this.viewport.height / 2);
    context.scale(this.zoom, this.zoom);
    context.rotate(this.rotation);
    context.translate(-this.position.x, -this.position.y);
  }

  screenToWorld(point: Vector2): Vector2 {
    return point
      .clone()
      .subtract({ x: this.viewport.width / 2, y: this.viewport.height / 2 })
      .scale(1 / this.zoom)
      .rotate(-this.rotation)
      .add(this.position);
  }

  worldToScreen(point: Vector2): Vector2 {
    return point
      .clone()
      .subtract(this.position)
      .rotate(this.rotation)
      .scale(this.zoom)
      .add({ x: this.viewport.width / 2, y: this.viewport.height / 2 });
  }

  visibleBounds(): Rect {
    const width = this.viewport.width / this.zoom;
    const height = this.viewport.height / this.zoom;
    return new Rect(this.position.x - width / 2, this.position.y - height / 2, width, height);
  }

  follow(target: Vector2, smoothing: number, deltaSeconds: number): void {
    const alpha = 1 - Math.exp(-smoothing * deltaSeconds);
    this.position.x += (target.x - this.position.x) * alpha;
    this.position.y += (target.y - this.position.y) * alpha;
  }
}
