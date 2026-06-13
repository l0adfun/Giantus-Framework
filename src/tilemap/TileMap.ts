import { Component } from "../core/Component.js";
import { Rect } from "../math/Rect.js";

export interface TileSet {
  image: CanvasImageSource;
  tileWidth: number;
  tileHeight: number;
  columns: number;
}

export interface TileMapOptions {
  width: number;
  height: number;
  tileWidth: number;
  tileHeight: number;
  data?: number[];
  tileset?: TileSet;
  solidTiles?: number[];
}

export class TileMap extends Component {
  width: number;
  height: number;
  tileWidth: number;
  tileHeight: number;
  data: number[];
  tileset: TileSet | undefined;
  solidTiles: Set<number>;

  constructor(options: TileMapOptions) {
    super();
    this.width = options.width;
    this.height = options.height;
    this.tileWidth = options.tileWidth;
    this.tileHeight = options.tileHeight;
    this.data = options.data ?? new Array(options.width * options.height).fill(0);
    this.tileset = options.tileset;
    this.solidTiles = new Set(options.solidTiles ?? []);
  }

  getTile(x: number, y: number): number {
    if (!this.inBounds(x, y)) {
      return 0;
    }
    return this.data[y * this.width + x] ?? 0;
  }

  setTile(x: number, y: number, tile: number): void {
    if (this.inBounds(x, y)) {
      this.data[y * this.width + x] = tile;
    }
  }

  inBounds(x: number, y: number): boolean {
    return x >= 0 && x < this.width && y >= 0 && y < this.height;
  }

  isSolid(x: number, y: number): boolean {
    return this.solidTiles.has(this.getTile(x, y));
  }

  worldToTile(x: number, y: number): { x: number; y: number } {
    return { x: Math.floor(x / this.tileWidth), y: Math.floor(y / this.tileHeight) };
  }

  override render(context: CanvasRenderingContext2D): void {
    if (!this.tileset) {
      this.#renderDebug(context);
      return;
    }
    for (let y = 0; y < this.height; y += 1) {
      for (let x = 0; x < this.width; x += 1) {
        const tile = this.getTile(x, y);
        if (tile <= 0) {
          continue;
        }
        const sourceIndex = tile - 1;
        const source = new Rect(
          (sourceIndex % this.tileset.columns) * this.tileset.tileWidth,
          Math.floor(sourceIndex / this.tileset.columns) * this.tileset.tileHeight,
          this.tileset.tileWidth,
          this.tileset.tileHeight
        );
        context.drawImage(
          this.tileset.image,
          source.x,
          source.y,
          source.width,
          source.height,
          x * this.tileWidth,
          y * this.tileHeight,
          this.tileWidth,
          this.tileHeight
        );
      }
    }
  }

  #renderDebug(context: CanvasRenderingContext2D): void {
    for (let y = 0; y < this.height; y += 1) {
      for (let x = 0; x < this.width; x += 1) {
        const tile = this.getTile(x, y);
        if (tile <= 0) {
          continue;
        }
        context.fillStyle = this.solidTiles.has(tile) ? "#3f7d58" : "#2f5f98";
        context.fillRect(x * this.tileWidth, y * this.tileHeight, this.tileWidth, this.tileHeight);
        context.strokeStyle = "rgba(255,255,255,0.12)";
        context.strokeRect(x * this.tileWidth, y * this.tileHeight, this.tileWidth, this.tileHeight);
      }
    }
  }
}
