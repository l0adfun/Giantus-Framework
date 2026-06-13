import { EventEmitter } from "./EventEmitter.js";
import { Entity } from "./Entity.js";
import { System } from "./System.js";
import { Camera2D } from "../rendering/Camera2D.js";

export interface SceneEvents {
  entityAdded: { entity: Entity };
  entityRemoved: { entity: Entity };
}

export class Scene {
  readonly events = new EventEmitter<SceneEvents>();
  readonly name: string;
  readonly camera = new Camera2D();
  background = "#111318";

  readonly #entities: Entity[] = [];
  readonly #systems: System[] = [];
  #started = false;

  constructor(name = "Scene") {
    this.name = name;
  }

  get entities(): readonly Entity[] {
    return this.#entities;
  }

  get systems(): readonly System[] {
    return this.#systems;
  }

  addEntity(entity: Entity): Entity {
    if (entity.scene && entity.scene !== this) {
      entity.scene.removeEntity(entity);
    }
    if (!this.#entities.includes(entity)) {
      entity.scene = this;
      this.#entities.push(entity);
      this.registerEntityTree(entity);
      this.events.emit("entityAdded", { entity });
    }
    return entity;
  }

  removeEntity(entity: Entity): void {
    const index = this.#entities.indexOf(entity);
    if (index >= 0) {
      this.#entities.splice(index, 1);
      this.unregisterEntityTree(entity);
      entity.scene = null;
      this.events.emit("entityRemoved", { entity });
    }
  }

  addSystem<T extends System>(system: T): T {
    if (system.scene) {
      throw new Error("System is already attached to a scene.");
    }
    system.scene = this;
    this.#systems.push(system);
    this.#systems.sort((a, b) => a.priority - b.priority);
    system.onAttach(this);
    if (this.#started) {
      system.start();
    }
    return system;
  }

  removeSystem(system: System): void {
    const index = this.#systems.indexOf(system);
    if (index >= 0) {
      this.#systems.splice(index, 1);
      system.onDetach(this);
      system.scene = null;
    }
  }

  registerEntityTree(entity: Entity): void {
    entity.scene = this;
    for (const child of entity.children) {
      this.registerEntityTree(child);
    }
  }

  unregisterEntityTree(entity: Entity): void {
    entity.scene = null;
    for (const child of entity.children) {
      this.unregisterEntityTree(child);
    }
  }

  start(): void {
    if (this.#started) {
      return;
    }
    this.#started = true;
    for (const system of this.#systems) {
      system.start();
    }
  }

  update(deltaSeconds: number): void {
    this.start();
    for (const system of this.#systems) {
      if (system.enabled) {
        system.update(deltaSeconds);
      }
    }
    for (const entity of this.#entities) {
      entity.update(deltaSeconds);
    }
  }

  fixedUpdate(fixedDeltaSeconds: number): void {
    for (const system of this.#systems) {
      if (system.enabled) {
        system.fixedUpdate(fixedDeltaSeconds);
      }
    }
    for (const entity of this.#entities) {
      entity.fixedUpdate(fixedDeltaSeconds);
    }
  }

  render(context: CanvasRenderingContext2D): void {
    for (const system of this.#systems) {
      if (system.enabled) {
        system.render(context);
      }
    }
    const ordered = [...this.#entities].sort((a, b) => a.zIndex - b.zIndex);
    for (const entity of ordered) {
      entity.render(context);
    }
  }
}
