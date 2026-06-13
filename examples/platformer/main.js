import {
  Body2D,
  CircleRenderer,
  Collider2D,
  Color,
  Component,
  Engine,
  Entity,
  ParticleEmitter,
  PhysicsWorld,
  RectangleRenderer,
  Scene,
  System,
  Vector2
} from "/dist/index.js";

const canvas = document.querySelector("#game");
if (!(canvas instanceof HTMLCanvasElement)) {
  throw new Error("The game canvas was not found.");
}

const engine = new Engine({
  canvas,
  width: window.innerWidth,
  height: window.innerHeight,
  pixelPerfect: true,
  diagnostics: true,
  clearColor: "#101319"
});

engine.input.bindActions({
  left: ["KeyA", "ArrowLeft"],
  right: ["KeyD", "ArrowRight"],
  jump: ["Space", "KeyW", "ArrowUp"],
  dash: ["ShiftLeft", "ShiftRight"]
});

window.addEventListener("resize", () => {
  engine.renderer.resize(window.innerWidth, window.innerHeight);
});

class CameraFollowSystem extends System {
  constructor(target) {
    super();
    this.target = target;
  }

  update(deltaSeconds) {
    this.scene.camera.zoom = 1.15;
    this.scene.camera.follow(this.target.position, 8, deltaSeconds);
  }
}

class PlayerController extends Component {
  constructor(input) {
    super();
    this.input = input;
    this.facing = 1;
    this.dashCooldown = 0;
  }

  update(deltaSeconds) {
    const body = this.entity.require(Body2D);
    const sprite = this.entity.require(RectangleRenderer);
    const direction = this.input.axis("left", "right");
    const maxSpeed = this.input.actionDown("dash") && this.dashCooldown <= 0 ? 520 : 310;
    const acceleration = body.grounded ? 2200 : 1300;

    if (direction !== 0) {
      this.facing = direction;
      body.velocity.x += direction * acceleration * deltaSeconds;
      body.velocity.x = Math.max(-maxSpeed, Math.min(maxSpeed, body.velocity.x));
    } else {
      const friction = body.grounded ? 12 : 4;
      body.velocity.x *= Math.max(0, 1 - friction * deltaSeconds);
    }

    if (this.input.actionPressed("jump") && body.grounded) {
      body.velocity.y = -650;
    }

    if (this.input.actionPressed("dash") && this.dashCooldown <= 0) {
      body.velocity.x = this.facing * 720;
      this.dashCooldown = 0.45;
    }

    this.dashCooldown = Math.max(0, this.dashCooldown - deltaSeconds);
    sprite.fill = body.grounded ? "#f7d154" : "#f0a85a";
  }
}

class ShardCollector extends Component {
  constructor() {
    super();
    this.total = 0;
  }

  update() {
    const collider = this.entity.require(Collider2D);
    for (const collision of collider.collisions) {
      if (collision.other.entity?.name.startsWith("Shard")) {
        collision.other.entity.active = false;
        this.total += 1;
      }
    }
  }
}

function createBlock(name, x, y, width, height, color = "#2e8c6a") {
  const block = new Entity(name, { position: new Vector2(x, y) });
  block.add(new RectangleRenderer({ width, height, fill: color, stroke: "rgba(255,255,255,0.12)" }));
  block.add(new Body2D({ type: "static" }));
  block.add(new Collider2D({ width, height, layer: "world", mask: ["player"] }));
  return block;
}

function createShard(index, x, y) {
  const shard = new Entity(`Shard ${index}`, { position: new Vector2(x, y) });
  shard.add(new CircleRenderer({ radius: 10, fill: "#8be9fd", stroke: "#c8f7ff" }));
  shard.add(new Collider2D({
    width: 24,
    height: 24,
    offset: new Vector2(-12, -12),
    isTrigger: true,
    layer: "collectible",
    mask: ["player"]
  }));
  return shard;
}

const scene = new Scene("Giantus Platformer");
scene.background = "#101319";
scene.addSystem(new PhysicsWorld({ gravity: new Vector2(0, 1850), iterations: 2 }));

const player = new Entity("Player", { position: new Vector2(150, 120), zIndex: 10 });
player.add(new RectangleRenderer({ width: 40, height: 56, fill: "#f7d154", stroke: "#fff3a3" }));
player.add(new Body2D({ type: "dynamic", drag: 0.1 }));
player.add(new Collider2D({ width: 40, height: 56, layer: "player", mask: ["world", "collectible"] }));
player.add(new ParticleEmitter({
  rate: 18,
  lifetime: [0.15, 0.35],
  speed: [20, 70],
  spreadRadians: Math.PI,
  directionRadians: Math.PI / 2,
  size: [1, 3],
  color: new Color(247, 209, 84, 0.55)
}));
player.add(new PlayerController(engine.input));
player.add(new ShardCollector());
scene.addEntity(player);
scene.addSystem(new CameraFollowSystem(player));

scene.addEntity(createBlock("Ground", -500, 440, 1800, 80, "#326f59"));
scene.addEntity(createBlock("Platform A", 140, 330, 220, 28, "#3f8f70"));
scene.addEntity(createBlock("Platform B", 460, 255, 260, 28, "#3f8f70"));
scene.addEntity(createBlock("Platform C", 840, 350, 240, 28, "#3f8f70"));
scene.addEntity(createBlock("Wall", -130, 190, 40, 250, "#2b6553"));

[
  [250, 292],
  [560, 217],
  [930, 312],
  [1120, 392]
].forEach(([x, y], index) => scene.addEntity(createShard(index + 1, x, y)));

engine.setScene(scene);
engine.start();
