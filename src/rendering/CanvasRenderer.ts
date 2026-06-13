import { Color } from "../math/Color.js";
import type { Rect } from "../math/Rect.js";
import type { Size } from "../utils/Types.js";
import { Camera2D } from "./Camera2D.js";

export interface CanvasRendererOptions {
  canvas: HTMLCanvasElement;
  width: number;
  height: number;
  pixelPerfect?: boolean;
  clearColor?: string;
}

export interface DrawImageOptions {
  source?: Rect;
  destination: Rect;
  opacity?: number;
  flipX?: boolean;
  flipY?: boolean;
}

export class CanvasRenderer {
  readonly canvas: HTMLCanvasElement;
  readonly context: CanvasRenderingContext2D;
  drawCalls = 0;
  clearColor: string;
  pixelPerfect: boolean;

  #size: Size;

  constructor(options: CanvasRendererOptions) {
    this.canvas = options.canvas;
    const context = options.canvas.getContext("2d", { alpha: false });
    if (!context) {
      throw new Error("Canvas 2D context is not available.");
    }
    this.context = context;
    this.#size = { width: options.width, height: options.height };
    this.clearColor = options.clearColor ?? "#111318";
    this.pixelPerfect = options.pixelPerfect ?? false;
    this.resize(options.width, options.height);
  }

  get width(): number {
    return this.#size.width;
  }

  get height(): number {
    return this.#size.height;
  }

  resize(width: number, height: number): void {
    const ratio = globalThis.devicePixelRatio || 1;
    this.#size = { width, height };
    this.canvas.width = Math.floor(width * ratio);
    this.canvas.height = Math.floor(height * ratio);
    this.canvas.style.width = `${width}px`;
    this.canvas.style.height = `${height}px`;
    this.context.setTransform(ratio, 0, 0, ratio, 0, 0);
    this.context.imageSmoothingEnabled = !this.pixelPerfect;
  }

  begin(clearColor = this.clearColor): void {
    this.drawCalls = 0;
    this.context.save();
    this.context.setTransform(globalThis.devicePixelRatio || 1, 0, 0, globalThis.devicePixelRatio || 1, 0, 0);
    this.context.fillStyle = clearColor;
    this.context.fillRect(0, 0, this.width, this.height);
    this.context.restore();
  }

  end(): void {}

  withCamera(camera: Camera2D | undefined, render: () => void): void {
    this.context.save();
    if (camera) {
      camera.viewport = { width: this.width, height: this.height };
      camera.apply(this.context);
    }
    render();
    this.context.restore();
  }

  fillRect(rect: Rect, color: string | Color): void {
    this.context.fillStyle = typeof color === "string" ? color : color.toCss();
    this.context.fillRect(rect.x, rect.y, rect.width, rect.height);
    this.drawCalls += 1;
  }

  strokeRect(rect: Rect, color: string | Color, lineWidth = 1): void {
    this.context.strokeStyle = typeof color === "string" ? color : color.toCss();
    this.context.lineWidth = lineWidth;
    this.context.strokeRect(rect.x, rect.y, rect.width, rect.height);
    this.drawCalls += 1;
  }

  drawImage(image: CanvasImageSource, options: DrawImageOptions): void {
    const { source, destination, opacity = 1, flipX = false, flipY = false } = options;
    this.context.save();
    this.context.globalAlpha *= opacity;
    if (flipX || flipY) {
      this.context.translate(destination.x + destination.width / 2, destination.y + destination.height / 2);
      this.context.scale(flipX ? -1 : 1, flipY ? -1 : 1);
      this.context.translate(-destination.width / 2, -destination.height / 2);
      if (source) {
        this.context.drawImage(
          image,
          source.x,
          source.y,
          source.width,
          source.height,
          0,
          0,
          destination.width,
          destination.height
        );
      } else {
        this.context.drawImage(image, 0, 0, destination.width, destination.height);
      }
    } else if (source) {
      this.context.drawImage(
        image,
        source.x,
        source.y,
        source.width,
        source.height,
        destination.x,
        destination.y,
        destination.width,
        destination.height
      );
    } else {
      this.context.drawImage(image, destination.x, destination.y, destination.width, destination.height);
    }
    this.context.restore();
    this.drawCalls += 1;
  }
}
