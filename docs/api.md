# API Overview

This document summarizes the primary public API. The generated declaration files in `dist/` are the source of truth after running `npm run build`.

## Core

- `Engine` starts, stops, steps, renders, and coordinates the active scene.
- `Scene` stores entities, systems, background color, events, and a camera.
- `Entity` stores transform state, components, children, activity, and z ordering.
- `Component` is the base class for reusable gameplay behavior.
- `System` is the base class for world-level services.
- `EventEmitter` provides typed event subscription and dispatch.

## Math

- `Vector2` supports mutable vector operations, interpolation, rotation, normalization, and distance.
- `Rect` supports bounds, containment, intersection, and expansion.
- `Matrix3` supports 2D affine transforms.
- `Color` converts RGBA and hex colors into CSS strings.
- `Random` provides deterministic seeded random values.
- `Easing` provides common easing functions for tweens and animation.

## Rendering

- `CanvasRenderer` wraps canvas sizing, high-DPI scaling, clearing, camera application, and basic drawing.
- `Camera2D` supports world/screen conversion, zoom, rotation, bounds, and smooth following.
- `SpriteRenderer` draws an image or sprite-sheet frame.
- `TextRenderer` draws canvas text.
- `RectangleRenderer` and `CircleRenderer` draw code-defined primitive art.

## Gameplay Systems

- `Input` provides key state, pointer state, and semantic action maps.
- `AssetManager` loads images, JSON, and text with custom loader registration.
- `AudioManager` loads and plays Web Audio buffers.
- `PhysicsWorld` integrates bodies and resolves AABB colliders.
- `Animator` plays `AnimationClip` frames on a `SpriteRenderer`.
- `ParticleEmitter` emits lightweight canvas particles.
- `TileMap` stores and renders code-defined tile layers.
- `Tween` and `TweenGroup` interpolate numeric object properties.
