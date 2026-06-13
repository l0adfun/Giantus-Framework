export type EasingFunction = (time: number) => number;

export const Easing = {
  linear: (time: number) => time,
  inQuad: (time: number) => time * time,
  outQuad: (time: number) => time * (2 - time),
  inOutQuad: (time: number) => (time < 0.5 ? 2 * time * time : -1 + (4 - 2 * time) * time),
  inCubic: (time: number) => time * time * time,
  outCubic: (time: number) => (--time) * time * time + 1,
  inOutCubic: (time: number) => time < 0.5 ? 4 * time * time * time : (time - 1) * (2 * time - 2) * (2 * time - 2) + 1,
  outBack: (time: number) => {
    const c1 = 1.70158;
    const c3 = c1 + 1;
    return 1 + c3 * Math.pow(time - 1, 3) + c1 * Math.pow(time - 1, 2);
  }
} satisfies Record<string, EasingFunction>;
