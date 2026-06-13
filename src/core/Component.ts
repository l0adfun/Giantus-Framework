import type { Entity } from "./Entity.js";
import type { Scene } from "./Scene.js";

export abstract class Component {
  entity: Entity | null = null;
  enabled = true;

  get scene(): Scene | null {
    return this.entity?.scene ?? null;
  }

  onAttach(): void {}

  onDetach(): void {}

  start(): void {}

  update(_deltaSeconds: number): void {}

  fixedUpdate(_fixedDeltaSeconds: number): void {}

  render(_context: CanvasRenderingContext2D): void {}
}
