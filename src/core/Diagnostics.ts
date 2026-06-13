export interface DiagnosticsSample {
  frame: number;
  fps: number;
  updateMs: number;
  renderMs: number;
  entityCount: number;
  drawCalls: number;
}

export class Diagnostics {
  enabled = false;
  sample: DiagnosticsSample = {
    frame: 0,
    fps: 0,
    updateMs: 0,
    renderMs: 0,
    entityCount: 0,
    drawCalls: 0
  };

  update(sample: DiagnosticsSample): void {
    this.sample = sample;
  }
}
