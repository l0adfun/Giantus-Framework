import type { Diagnostics } from "../core/Diagnostics.js";

export class DebugOverlay {
  constructor(private readonly diagnostics: Diagnostics) {}

  render(context: CanvasRenderingContext2D): void {
    if (!this.diagnostics.enabled) {
      return;
    }
    const sample = this.diagnostics.sample;
    const lines = [
      `FPS: ${sample.fps.toFixed(1)}`,
      `Frame: ${sample.frame}`,
      `Update: ${sample.updateMs.toFixed(2)}ms`,
      `Render: ${sample.renderMs.toFixed(2)}ms`,
      `Entities: ${sample.entityCount}`,
      `Draw Calls: ${sample.drawCalls}`
    ];
    context.save();
    context.font = "12px ui-monospace, SFMono-Regular, Consolas, monospace";
    context.textBaseline = "top";
    context.fillStyle = "rgba(0, 0, 0, 0.72)";
    context.fillRect(12, 12, 180, lines.length * 18 + 12);
    context.fillStyle = "#d7fbe8";
    for (let index = 0; index < lines.length; index += 1) {
      context.fillText(lines[index]!, 20, 20 + index * 18);
    }
    context.restore();
  }
}
