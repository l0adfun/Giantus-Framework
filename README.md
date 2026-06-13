# Giantus Framework

Giantus Framework is a professional, code-first 2D game framework for TypeScript and HTML5 Canvas. It is designed for developers who want a clean runtime, explicit game code, deterministic building blocks, and a package that can be understood without a visual editor.

## Highlights

- Fixed-step game loop with variable rendering, FPS diagnostics, and manual stepping support.
- Entity/component architecture with scenes, systems, lifecycle hooks, hierarchical transforms, and z ordering.
- Canvas renderer with camera support, high-DPI scaling, pixel-perfect rendering, sprites, text, rectangles, circles, and low-level drawing access.
- Keyboard, pointer, and action-map input designed for readable gameplay code.
- Asset manager for images, JSON, and text, plus an audio manager built on Web Audio.
- AABB physics with dynamic, static, and kinematic bodies, gravity, triggers, layers, masks, and collision resolution.
- Animation clips, sprite-sheet playback, tweens, particles, deterministic random numbers, tile maps, and utility primitives.
- Dependency-free tooling: build with TypeScript, serve examples with the included dev server, and scaffold games with the CLI.

## Quick Start

```bash
npm run build
npm run dev
```

Open `http://localhost:5173` to run the included platformer demo.

## Minimal Game

```ts
import { Engine, Scene, Entity, RectangleRenderer, Vector2 } from "giantus-framework";

const canvas = document.querySelector<HTMLCanvasElement>("#game");
if (!canvas) throw new Error("Canvas not found.");

const engine = new Engine({ canvas, width: 1280, height: 720, pixelPerfect: true });
const scene = new Scene("Main");

const player = new Entity("Player", { position: new Vector2(200, 160) });
player.add(new RectangleRenderer({ width: 48, height: 48, fill: "#f7d154" }));
scene.addEntity(player);

engine.setScene(scene);
engine.start();
```

## Project Structure

```text
src/
  animation/    Sprite-sheet animation clips and playback.
  assets/       Extensible asset loading and cache management.
  audio/        Web Audio loading and playback.
  core/         Engine, scenes, entities, components, systems, events, timing.
  debug/        Runtime diagnostics overlay.
  input/        Keyboard, pointer, and action input.
  math/         Vectors, rectangles, colors, matrices, easing, random.
  particles/    Lightweight particle emitter.
  physics/      AABB body, collider, trigger, and resolution systems.
  rendering/    Canvas renderer, camera, sprite, text, and primitive renderers.
  tilemap/      Code-driven tile map rendering and collision metadata.
  tween/        Numeric tweening primitives.
```

## Development Commands

- `npm run build` compiles TypeScript into `dist/`.
- `npm run typecheck` validates the source without emitting files.
- `npm test` builds the framework and runs Node tests.
- `npm run dev` builds and serves the platformer example.
- `npm run clean` removes generated build output.

## Design Philosophy

Giantus is intentionally code-first. Scenes are ordinary classes or scripts, game objects are entities with explicit components, and systems are small runtime services. The framework favors readable primitives over hidden editor state, so games remain easy to refactor, test, and version-control.
