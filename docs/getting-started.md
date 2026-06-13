# Getting Started

Giantus Framework ships as a TypeScript-first package with dependency-free runtime code. The browser only needs the compiled `dist/` output and an HTML canvas.

## Build The Framework

```bash
npm run build
```

The compiled JavaScript and declaration files are written to `dist/`.

## Run The Demo

```bash
npm run dev
```

The included server serves the repository root and opens the platformer demo at `http://localhost:5173`.

## Create A Scene

```ts
const scene = new Scene("Level One");
scene.background = "#101319";
scene.camera.zoom = 1.2;
```

Scenes own entities and systems. The engine owns the active scene and calls fixed update, update, and render in a predictable order.

## Add Gameplay

```ts
class PlayerController extends Component {
  update(deltaSeconds: number): void {
    const body = this.entity?.get(Body2D);
    if (!body) return;
    body.velocity.x += 1200 * deltaSeconds;
  }
}
```

Components keep gameplay behavior close to the entity that owns it. Systems are better for world-level services such as physics, camera orchestration, spawning, AI directors, or global effects.
