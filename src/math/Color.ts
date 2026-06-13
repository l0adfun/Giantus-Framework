export class Color {
  constructor(
    public r = 255,
    public g = 255,
    public b = 255,
    public a = 1
  ) {}

  static readonly white = Object.freeze(new Color(255, 255, 255, 1));
  static readonly black = Object.freeze(new Color(0, 0, 0, 1));
  static readonly transparent = Object.freeze(new Color(0, 0, 0, 0));

  static fromHex(hex: string): Color {
    const normalized = hex.replace("#", "");
    if (![3, 4, 6, 8].includes(normalized.length)) {
      throw new Error(`Invalid hex color: ${hex}`);
    }

    const expanded = normalized.length <= 4
      ? normalized.split("").map((character) => character + character).join("")
      : normalized;

    const value = Number.parseInt(expanded, 16);
    const hasAlpha = expanded.length === 8;
    const r = (value >> (hasAlpha ? 24 : 16)) & 255;
    const g = (value >> (hasAlpha ? 16 : 8)) & 255;
    const b = (value >> (hasAlpha ? 8 : 0)) & 255;
    const a = hasAlpha ? (value & 255) / 255 : 1;
    return new Color(r, g, b, a);
  }

  clone(): Color {
    return new Color(this.r, this.g, this.b, this.a);
  }

  toCss(): string {
    if (this.a >= 1) {
      return `rgb(${this.r}, ${this.g}, ${this.b})`;
    }
    return `rgba(${this.r}, ${this.g}, ${this.b}, ${this.a})`;
  }
}
