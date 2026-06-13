import { Component } from "../core/Component.js";
import { Rect } from "../math/Rect.js";

export interface SpriteRendererOptions {
  image: CanvasImageSource;
  source?: Rect;
  width?: number;
  height?: number;
  opacity?: number;
  flipX?: boolean;
  flipY?: boolean;
}

export class SpriteRenderer extends Component {
  image: CanvasImageSource;
  source: Rect | undefined;
  width: number;
  height: number;
  opacity: number;
  flipX: boolean;
  flipY: boolean;

  constructor(options: SpriteRendererOptions) {
    super();
    this.image = options.image;
    this.source = options.source;
    this.width = options.width ?? options.source?.width ?? Number((options.image as HTMLImageElement).width ?? 0);
    this.height = options.height ?? options.source?.height ?? Number((options.image as HTMLImageElement).height ?? 0);
    this.opacity = options.opacity ?? 1;
    this.flipX = options.flipX ?? false;
    this.flipY = options.flipY ?? false;
  }

  override render(context: CanvasRenderingContext2D): void {
    context.save();
    context.globalAlpha *= this.opacity;
    const dx = this.flipX ? this.width : 0;
    const dy = this.flipY ? this.height : 0;
    context.scale(this.flipX ? -1 : 1, this.flipY ? -1 : 1);
    if (this.source) {
      context.drawImage(
        this.image,
        this.source.x,
        this.source.y,
        this.source.width,
        this.source.height,
        -dx,
        -dy,
        this.width,
        this.height
      );
    } else {
      context.drawImage(this.image, -dx, -dy, this.width, this.height);
    }
    context.restore();
  }
}
