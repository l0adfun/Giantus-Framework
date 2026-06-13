import { Component } from "../core/Component.js";

export interface TextRendererOptions {
  text: string;
  font?: string;
  color?: string;
  align?: CanvasTextAlign;
  baseline?: CanvasTextBaseline;
  maxWidth?: number;
}

export class TextRenderer extends Component {
  text: string;
  font: string;
  color: string;
  align: CanvasTextAlign;
  baseline: CanvasTextBaseline;
  maxWidth: number | undefined;

  constructor(options: TextRendererOptions) {
    super();
    this.text = options.text;
    this.font = options.font ?? "16px system-ui, sans-serif";
    this.color = options.color ?? "#ffffff";
    this.align = options.align ?? "left";
    this.baseline = options.baseline ?? "top";
    this.maxWidth = options.maxWidth;
  }

  override render(context: CanvasRenderingContext2D): void {
    context.font = this.font;
    context.fillStyle = this.color;
    context.textAlign = this.align;
    context.textBaseline = this.baseline;
    if (this.maxWidth) {
      context.fillText(this.text, 0, 0, this.maxWidth);
    } else {
      context.fillText(this.text, 0, 0);
    }
  }
}
