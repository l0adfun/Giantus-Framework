import { Component } from "../core/Component.js";
import { Color } from "../math/Color.js";

export interface RectangleRendererOptions {
  width: number;
  height: number;
  fill?: string | Color;
  stroke?: string | Color;
  lineWidth?: number;
}

export class RectangleRenderer extends Component {
  width: number;
  height: number;
  fill: string | Color | undefined;
  stroke: string | Color | undefined;
  lineWidth: number;

  constructor(options: RectangleRendererOptions) {
    super();
    this.width = options.width;
    this.height = options.height;
    this.fill = options.fill;
    this.stroke = options.stroke;
    this.lineWidth = options.lineWidth ?? 1;
  }

  override render(context: CanvasRenderingContext2D): void {
    if (this.fill) {
      context.fillStyle = typeof this.fill === "string" ? this.fill : this.fill.toCss();
      context.fillRect(0, 0, this.width, this.height);
    }
    if (this.stroke) {
      context.strokeStyle = typeof this.stroke === "string" ? this.stroke : this.stroke.toCss();
      context.lineWidth = this.lineWidth;
      context.strokeRect(0, 0, this.width, this.height);
    }
  }
}

export interface CircleRendererOptions {
  radius: number;
  fill?: string | Color;
  stroke?: string | Color;
  lineWidth?: number;
}

export class CircleRenderer extends Component {
  radius: number;
  fill: string | Color | undefined;
  stroke: string | Color | undefined;
  lineWidth: number;

  constructor(options: CircleRendererOptions) {
    super();
    this.radius = options.radius;
    this.fill = options.fill;
    this.stroke = options.stroke;
    this.lineWidth = options.lineWidth ?? 1;
  }

  override render(context: CanvasRenderingContext2D): void {
    context.beginPath();
    context.arc(0, 0, this.radius, 0, Math.PI * 2);
    if (this.fill) {
      context.fillStyle = typeof this.fill === "string" ? this.fill : this.fill.toCss();
      context.fill();
    }
    if (this.stroke) {
      context.strokeStyle = typeof this.stroke === "string" ? this.stroke : this.stroke.toCss();
      context.lineWidth = this.lineWidth;
      context.stroke();
    }
  }
}
