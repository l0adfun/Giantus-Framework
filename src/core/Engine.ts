import { AssetManager } from "../assets/AssetManager.js";
import { AudioManager } from "../audio/AudioManager.js";
import { DebugOverlay } from "../debug/DebugOverlay.js";
import { Input } from "../input/Input.js";
import { CanvasRenderer } from "../rendering/CanvasRenderer.js";
import { Clock } from "./Clock.js";
import { Diagnostics } from "./Diagnostics.js";
import { EventEmitter } from "./EventEmitter.js";
import type { Scene } from "./Scene.js";

export interface EngineEvents {
  started: { engine: Engine };
  stopped: { engine: Engine };
  sceneChanged: { previous: Scene | null; current: Scene };
}

export interface EngineOptions {
  canvas: HTMLCanvasElement;
  width?: number;
  height?: number;
  pixelPerfect?: boolean;
  fixedDeltaSeconds?: number;
  maxFixedSteps?: number;
  clearColor?: string;
  autoStart?: boolean;
  diagnostics?: boolean;
}

export class Engine {
  readonly events = new EventEmitter<EngineEvents>();
  readonly clock = new Clock();
  readonly diagnostics = new Diagnostics();
  readonly renderer: CanvasRenderer;
  readonly input: Input;
  readonly assets = new AssetManager();
  readonly audio = new AudioManager();
  readonly debugOverlay: DebugOverlay;

  fixedDeltaSeconds: number;
  maxFixedSteps: number;
  activeScene: Scene | null = null;

  #running = false;
  #animationFrame = 0;
  #fixedAccumulator = 0;

  constructor(options: EngineOptions) {
    this.fixedDeltaSeconds = options.fixedDeltaSeconds ?? 1 / 60;
    this.maxFixedSteps = options.maxFixedSteps ?? 5;
    this.renderer = new CanvasRenderer({
      canvas: options.canvas,
      width: options.width ?? 1280,
      height: options.height ?? 720,
      pixelPerfect: options.pixelPerfect ?? false,
      clearColor: options.clearColor ?? "#111318"
    });
    this.input = new Input(options.canvas);
    this.diagnostics.enabled = options.diagnostics ?? false;
    this.debugOverlay = new DebugOverlay(this.diagnostics);
    if (options.autoStart) {
      queueMicrotask(() => this.start());
    }
  }

  setScene(scene: Scene): void {
    const previous = this.activeScene;
    this.activeScene = scene;
    scene.start();
    this.events.emit("sceneChanged", { previous, current: scene });
  }

  start(): void {
    if (this.#running) {
      return;
    }
    this.#running = true;
    this.clock.reset();
    this.events.emit("started", { engine: this });
    this.#animationFrame = requestAnimationFrame(this.#frame);
  }

  stop(): void {
    if (!this.#running) {
      return;
    }
    this.#running = false;
    cancelAnimationFrame(this.#animationFrame);
    this.events.emit("stopped", { engine: this });
  }

  step(deltaSeconds: number): void {
    if (!this.activeScene) {
      return;
    }
    const updateStart = performance.now();
    this.input.update();
    this.#fixedAccumulator += deltaSeconds;
    let steps = 0;
    while (this.#fixedAccumulator >= this.fixedDeltaSeconds && steps < this.maxFixedSteps) {
      this.activeScene.fixedUpdate(this.fixedDeltaSeconds);
      this.#fixedAccumulator -= this.fixedDeltaSeconds;
      steps += 1;
    }
    if (steps === this.maxFixedSteps) {
      this.#fixedAccumulator = 0;
    }
    this.activeScene.update(deltaSeconds);
    this.input.endFrame();
    const updateMs = performance.now() - updateStart;

    const renderStart = performance.now();
    this.renderer.begin(this.activeScene.background);
    this.renderer.withCamera(this.activeScene.camera, () => {
      this.activeScene?.render(this.renderer.context);
    });
    this.renderer.end();
    const renderMs = performance.now() - renderStart;

    if (this.diagnostics.enabled) {
      const snapshot = this.clock.tick(performance.now());
      this.diagnostics.update({
        frame: snapshot.frame,
        fps: snapshot.fps,
        updateMs,
        renderMs,
        entityCount: this.activeScene.entities.length,
        drawCalls: this.renderer.drawCalls
      });
      this.debugOverlay.render(this.renderer.context);
    }
  }

  readonly #frame = (time: number): void => {
    if (!this.#running) {
      return;
    }
    const snapshot = this.clock.tick(time);
    if (this.activeScene) {
      const updateStart = performance.now();
      this.input.update();
      this.#fixedAccumulator += snapshot.deltaSeconds;
      let steps = 0;
      while (this.#fixedAccumulator >= this.fixedDeltaSeconds && steps < this.maxFixedSteps) {
        this.activeScene.fixedUpdate(this.fixedDeltaSeconds);
        this.#fixedAccumulator -= this.fixedDeltaSeconds;
        steps += 1;
      }
      if (steps === this.maxFixedSteps) {
        this.#fixedAccumulator = 0;
      }
      this.activeScene.update(snapshot.deltaSeconds);
      this.input.endFrame();
      const updateMs = performance.now() - updateStart;

      const renderStart = performance.now();
      this.renderer.begin(this.activeScene.background);
      this.renderer.withCamera(this.activeScene.camera, () => {
        this.activeScene?.render(this.renderer.context);
      });
      this.renderer.end();
      const renderMs = performance.now() - renderStart;

      if (this.diagnostics.enabled) {
        this.diagnostics.update({
          frame: snapshot.frame,
          fps: snapshot.fps,
          updateMs,
          renderMs,
          entityCount: this.activeScene.entities.length,
          drawCalls: this.renderer.drawCalls
        });
        this.debugOverlay.render(this.renderer.context);
      }
    }
    this.#animationFrame = requestAnimationFrame(this.#frame);
  };
}
