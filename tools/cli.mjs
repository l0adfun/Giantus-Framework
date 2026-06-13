#!/usr/bin/env node
import { mkdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";

const [, , command, destination = "giantus-game"] = process.argv;

if (!command || ["help", "--help", "-h"].includes(command)) {
  console.log(`Giantus Framework CLI

Commands:
  giantus create <folder>   Create a code-first Giantus game project.
`);
  process.exit(0);
}

if (command !== "create") {
  console.error(`Unknown command: ${command}`);
  process.exit(1);
}

const target = resolve(destination);
await mkdir(resolve(target, "src"), { recursive: true });

await writeFile(
  resolve(target, "package.json"),
  `${JSON.stringify(
    {
      name: "giantus-game",
      version: "0.1.0",
      private: true,
      type: "module",
      scripts: {
        dev: "giantus-dev ."
      },
      dependencies: {
        "giantus-framework": "^0.1.0"
      }
    },
    null,
    2
  )}\n`
);

await writeFile(
  resolve(target, "index.html"),
  `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Giantus Game</title>
    <style>
      html, body { margin: 0; height: 100%; background: #101319; }
      canvas { display: block; width: 100vw; height: 100vh; }
    </style>
  </head>
  <body>
    <canvas id="game"></canvas>
    <script type="importmap">
      {
        "imports": {
          "giantus-framework": "./node_modules/giantus-framework/dist/index.js"
        }
      }
    </script>
    <script type="module" src="./src/main.js"></script>
  </body>
</html>
`
);

await writeFile(
  resolve(target, "src", "main.js"),
  `import { Engine, Scene, Entity, RectangleRenderer, Vector2 } from "giantus-framework";

const canvas = document.querySelector("#game");
const engine = new Engine({ canvas, width: 1280, height: 720, pixelPerfect: true });
const scene = new Scene("Main");

const player = new Entity("Player", { position: new Vector2(200, 200) });
player.add(new RectangleRenderer({ width: 48, height: 48, fill: "#f7d154" }));
scene.addEntity(player);

engine.setScene(scene);
engine.start();
`
);

console.log(`Created Giantus project at ${target}`);
