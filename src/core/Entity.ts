import { Matrix3 } from "../math/Matrix3.js";
import { Vector2 } from "../math/Vector2.js";
import type { Constructor } from "../utils/Types.js";
import { Component } from "./Component.js";
import type { Scene } from "./Scene.js";

let nextEntityId = 1;

export interface TransformOptions {
  position?: Vector2;
  rotation?: number;
  scale?: Vector2;
  origin?: Vector2;
  zIndex?: number;
}

export class Entity {
  readonly id = nextEntityId++;
  readonly name: string;
  readonly position: Vector2;
  readonly scale: Vector2;
  readonly origin: Vector2;
  rotation = 0;
  zIndex = 0;
  active = true;
  parent: Entity | null = null;
  scene: Scene | null = null;

  readonly #children: Entity[] = [];
  readonly #components: Component[] = [];
  #started = false;

  constructor(name = `Entity ${nextEntityId}`, transform: TransformOptions = {}) {
    this.name = name;
    this.position = transform.position?.clone() ?? new Vector2();
    this.scale = transform.scale?.clone() ?? new Vector2(1, 1);
    this.origin = transform.origin?.clone() ?? new Vector2();
    this.rotation = transform.rotation ?? 0;
    this.zIndex = transform.zIndex ?? 0;
  }

  get children(): readonly Entity[] {
    return this.#children;
  }

  get components(): readonly Component[] {
    return this.#components;
  }

  addChild(child: Entity): this {
    if (child.parent) {
      child.parent.removeChild(child);
    }
    child.parent = this;
    child.scene = this.scene;
    this.#children.push(child);
    this.scene?.registerEntityTree(child);
    return this;
  }

  removeChild(child: Entity): this {
    const index = this.#children.indexOf(child);
    if (index >= 0) {
      this.#children.splice(index, 1);
      this.scene?.unregisterEntityTree(child);
      child.parent = null;
      child.scene = null;
    }
    return this;
  }

  add<T extends Component>(component: T): T {
    if (component.entity) {
      throw new Error("Component is already attached to an entity.");
    }
    component.entity = this;
    this.#components.push(component);
    component.onAttach();
    if (this.#started) {
      component.start();
    }
    return component;
  }

  remove(component: Component): void {
    const index = this.#components.indexOf(component);
    if (index >= 0) {
      this.#components.splice(index, 1);
      component.onDetach();
      component.entity = null;
    }
  }

  get<T extends Component>(type: Constructor<T>): T | null {
    return this.#components.find((component): component is T => component instanceof type) ?? null;
  }

  require<T extends Component>(type: Constructor<T>): T {
    const component = this.get(type);
    if (!component) {
      throw new Error(`${this.name} does not contain component ${type.name}.`);
    }
    return component;
  }

  update(deltaSeconds: number): void {
    if (!this.active) {
      return;
    }
    if (!this.#started) {
      this.#started = true;
      for (const component of this.#components) {
        component.start();
      }
    }
    for (const component of this.#components) {
      if (component.enabled) {
        component.update(deltaSeconds);
      }
    }
    for (const child of this.#children) {
      child.update(deltaSeconds);
    }
  }

  fixedUpdate(fixedDeltaSeconds: number): void {
    if (!this.active) {
      return;
    }
    for (const component of this.#components) {
      if (component.enabled) {
        component.fixedUpdate(fixedDeltaSeconds);
      }
    }
    for (const child of this.#children) {
      child.fixedUpdate(fixedDeltaSeconds);
    }
  }

  render(context: CanvasRenderingContext2D): void {
    if (!this.active) {
      return;
    }
    context.save();
    context.translate(this.position.x, this.position.y);
    context.rotate(this.rotation);
    context.scale(this.scale.x, this.scale.y);
    context.translate(-this.origin.x, -this.origin.y);

    for (const component of this.#components) {
      if (component.enabled) {
        component.render(context);
      }
    }

    const orderedChildren = [...this.#children].sort((a, b) => a.zIndex - b.zIndex);
    for (const child of orderedChildren) {
      child.render(context);
    }
    context.restore();
  }

  worldMatrix(): Matrix3 {
    const local = Matrix3.translation(this.position.x, this.position.y)
      .multiply(Matrix3.rotation(this.rotation))
      .multiply(Matrix3.scale(this.scale.x, this.scale.y))
      .multiply(Matrix3.translation(-this.origin.x, -this.origin.y));
    return this.parent ? this.parent.worldMatrix().multiply(local) : local;
  }
}
