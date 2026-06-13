# Architecture

Giantus is built around five layers: engine orchestration, scene composition, entity/component gameplay, system-level services, and rendering/input/asset infrastructure.

## Engine

`Engine` owns the canvas renderer, input, asset manager, audio manager, diagnostics, and the active scene. It runs a fixed timestep for simulation and a variable timestep for normal updates and rendering.

Frame order:

1. Input frame state is updated.
2. Fixed simulation steps run until the accumulator is drained.
3. Scene systems update.
4. Entity components update.
5. The scene is rendered through its camera.
6. Diagnostics are rendered in screen space.
7. Pressed and released input state is cleared.

## Scene

`Scene` owns root entities and systems. Systems run before entities and are sorted by priority. The built-in `PhysicsWorld` uses a negative priority so it runs early in fixed updates.

## Entity And Component

`Entity` provides transform state, parent/child hierarchy, lifecycle, and component storage. `Component` classes define behavior through `start`, `update`, `fixedUpdate`, and `render` hooks.

## Rendering

Rendering uses the HTML5 Canvas 2D API. Giantus provides high-DPI scaling, camera transforms, sprite drawing, text drawing, and primitive renderers. Advanced games can still access `CanvasRenderingContext2D` directly from custom components and systems.

## Physics

Physics is intentionally compact and predictable. It provides AABB colliders, dynamic/static/kinematic bodies, gravity, drag, triggers, layers, masks, and simple separation. It is ideal for platformers, arcade games, prototypes, and deterministic collision logic.
