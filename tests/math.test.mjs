import test from "node:test";
import assert from "node:assert/strict";
import { EventEmitter, Random, Rect, Tween, Vector2 } from "../dist/index.js";

test("Vector2 supports stable arithmetic", () => {
  const value = new Vector2(3, 4);
  assert.equal(value.magnitude, 5);
  assert.deepEqual(value.normalize().toArray().map((entry) => Number(entry.toFixed(3))), [0.6, 0.8]);
});

test("Rect detects intersections and containment", () => {
  const a = new Rect(0, 0, 10, 10);
  const b = new Rect(5, 5, 10, 10);
  assert.equal(a.contains(new Vector2(3, 3)), true);
  assert.equal(a.intersects(b), true);
  assert.deepEqual(a.intersection(b), new Rect(5, 5, 5, 5));
});

test("Random produces repeatable sequences", () => {
  const a = new Random(42);
  const b = new Random(42);
  assert.deepEqual([a.next(), a.next(), a.next()], [b.next(), b.next(), b.next()]);
});

test("EventEmitter dispatches typed events", () => {
  const emitter = new EventEmitter();
  let total = 0;
  const off = emitter.on("score", (event) => {
    total += event.value;
  });
  emitter.emit("score", { value: 3 });
  off();
  emitter.emit("score", { value: 10 });
  assert.equal(total, 3);
});

test("Tween interpolates numeric properties", () => {
  const target = { x: 0 };
  const tween = new Tween({ target, to: { x: 10 }, durationSeconds: 1 });
  tween.update(0.25);
  assert.equal(target.x, 2.5);
  tween.update(0.75);
  assert.equal(target.x, 10);
  assert.equal(tween.complete, true);
});
