import { System } from "../core/System.js";
import { Rect } from "../math/Rect.js";
import { Vector2 } from "../math/Vector2.js";
import { Body2D } from "./Body2D.js";
import { Collider2D, type Collision } from "./Collider2D.js";

export interface PhysicsWorldOptions {
  gravity?: Vector2;
  iterations?: number;
}

export class PhysicsWorld extends System {
  readonly gravity: Vector2;
  iterations: number;

  constructor(options: PhysicsWorldOptions = {}) {
    super();
    this.priority = -100;
    this.gravity = options.gravity?.clone() ?? new Vector2(0, 1600);
    this.iterations = options.iterations ?? 1;
  }

  override fixedUpdate(fixedDeltaSeconds: number): void {
    if (!this.scene) {
      return;
    }

    const bodies = this.scene.entities
      .map((entity) => entity.get(Body2D))
      .filter((body): body is Body2D => body !== null);
    const colliders = this.scene.entities
      .map((entity) => entity.get(Collider2D))
      .filter((collider): collider is Collider2D => collider !== null);

    for (const collider of colliders) {
      collider.collisions.length = 0;
    }
    for (const body of bodies) {
      body.grounded = false;
      body.integrate(fixedDeltaSeconds, this.gravity);
    }
    for (let index = 0; index < this.iterations; index += 1) {
      this.#resolvePairs(colliders);
    }
  }

  #resolvePairs(colliders: Collider2D[]): void {
    for (let aIndex = 0; aIndex < colliders.length; aIndex += 1) {
      for (let bIndex = aIndex + 1; bIndex < colliders.length; bIndex += 1) {
        const a = colliders[aIndex]!;
        const b = colliders[bIndex]!;
        if (a.entity === b.entity || !a.canCollideWith(b)) {
          continue;
        }
        const collision = this.#test(a, b);
        if (!collision) {
          continue;
        }
        a.collisions.push(collision);
        b.collisions.push({ self: b, other: a, normal: collision.normal.clone().scale(-1), depth: collision.depth });
        if (!a.isTrigger && !b.isTrigger) {
          this.#separate(collision);
        }
      }
    }
  }

  #test(a: Collider2D, b: Collider2D): Collision | null {
    const ab = a.bounds();
    const bb = b.bounds();
    if (!ab.intersects(bb)) {
      return null;
    }

    const overlapX = Math.min(ab.right - bb.left, bb.right - ab.left);
    const overlapY = Math.min(ab.bottom - bb.top, bb.bottom - ab.top);
    if (overlapX < overlapY) {
      const normal = ab.center.x < bb.center.x ? new Vector2(-1, 0) : new Vector2(1, 0);
      return { self: a, other: b, normal, depth: overlapX };
    }
    const normal = ab.center.y < bb.center.y ? new Vector2(0, -1) : new Vector2(0, 1);
    return { self: a, other: b, normal, depth: overlapY };
  }

  #separate(collision: Collision): void {
    const aEntity = collision.self.entity;
    const bEntity = collision.other.entity;
    if (!aEntity || !bEntity) {
      return;
    }
    const aBody = aEntity.get(Body2D);
    const bBody = bEntity.get(Body2D);
    const aDynamic = aBody?.type === "dynamic";
    const bDynamic = bBody?.type === "dynamic";

    if (!aDynamic && !bDynamic) {
      return;
    }

    const moveA = aDynamic && bDynamic ? collision.depth / 2 : aDynamic ? collision.depth : 0;
    const moveB = aDynamic && bDynamic ? collision.depth / 2 : bDynamic ? collision.depth : 0;

    aEntity.position.add(collision.normal.clone().scale(moveA));
    bEntity.position.subtract(collision.normal.clone().scale(moveB));

    this.#cancelVelocity(aBody, collision.normal, true);
    this.#cancelVelocity(bBody, collision.normal.clone().scale(-1), false);
  }

  #cancelVelocity(body: Body2D | null, normal: Vector2, self: boolean): void {
    if (!body || body.type !== "dynamic") {
      return;
    }
    const velocityIntoSurface = Vector2.dot(body.velocity, normal);
    if (velocityIntoSurface < 0) {
      body.velocity.subtract(normal.clone().scale(velocityIntoSurface));
    }
    if (normal.y < -0.5 && self) {
      body.grounded = true;
    }
  }

  queryRect(area: Rect): Collider2D[] {
    if (!this.scene) {
      return [];
    }
    return this.scene.entities
      .map((entity) => entity.get(Collider2D))
      .filter((collider): collider is Collider2D => collider !== null && collider.bounds().intersects(area));
  }
}
