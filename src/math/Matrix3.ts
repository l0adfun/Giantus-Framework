import { Vector2 } from "./Vector2.js";
import type { PointLike } from "../utils/Types.js";

export class Matrix3 {
  readonly values: Float32Array;

  constructor(values?: Iterable<number>) {
    this.values = new Float32Array(values ?? [1, 0, 0, 0, 1, 0, 0, 0, 1]);
  }

  static identity(): Matrix3 {
    return new Matrix3();
  }

  static translation(x: number, y: number): Matrix3 {
    return new Matrix3([1, 0, x, 0, 1, y, 0, 0, 1]);
  }

  static rotation(radians: number): Matrix3 {
    const cosine = Math.cos(radians);
    const sine = Math.sin(radians);
    return new Matrix3([cosine, -sine, 0, sine, cosine, 0, 0, 0, 1]);
  }

  static scale(x: number, y: number): Matrix3 {
    return new Matrix3([x, 0, 0, 0, y, 0, 0, 0, 1]);
  }

  clone(): Matrix3 {
    return new Matrix3(this.values);
  }

  multiply(other: Matrix3): this {
    const a = this.values;
    const b = other.values;
    const next = new Float32Array(9);

    next[0] = a[0]! * b[0]! + a[1]! * b[3]! + a[2]! * b[6]!;
    next[1] = a[0]! * b[1]! + a[1]! * b[4]! + a[2]! * b[7]!;
    next[2] = a[0]! * b[2]! + a[1]! * b[5]! + a[2]! * b[8]!;
    next[3] = a[3]! * b[0]! + a[4]! * b[3]! + a[5]! * b[6]!;
    next[4] = a[3]! * b[1]! + a[4]! * b[4]! + a[5]! * b[7]!;
    next[5] = a[3]! * b[2]! + a[4]! * b[5]! + a[5]! * b[8]!;
    next[6] = a[6]! * b[0]! + a[7]! * b[3]! + a[8]! * b[6]!;
    next[7] = a[6]! * b[1]! + a[7]! * b[4]! + a[8]! * b[7]!;
    next[8] = a[6]! * b[2]! + a[7]! * b[5]! + a[8]! * b[8]!;

    this.values.set(next);
    return this;
  }

  transformPoint(point: PointLike): Vector2 {
    const m = this.values;
    return new Vector2(
      point.x * m[0]! + point.y * m[1]! + m[2]!,
      point.x * m[3]! + point.y * m[4]! + m[5]!
    );
  }
}
