import type { Scene } from "./Scene.js";

export abstract class System {
  enabled = true;
  scene: Scene | null = null;
  priority = 0;

  onAttach(_scene: Scene): void {}

  onDetach(_scene: Scene): void {}

  start(): void {}

  update(_deltaSeconds: number): void {}

  fixedUpdate(_fixedDeltaSeconds: number): void {}

  render(_context: CanvasRenderingContext2D): void {}
}
