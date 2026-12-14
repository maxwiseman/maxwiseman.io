import { Mesh } from "../../lattice/mesh";
import { box, stroke } from "../../lattice/parts";
import { dial, ring, rod, turn } from "./solids";

export function steering() {
  const m = new Mesh();
  // Instrument pod and the two dials behind the wheel.
  box(m, -358, -237, -180, 716, 309, 166, 0.4, 0.32, 0.64);
  for (const x of [-177, 177]) {
    dial(m, x, -83, -172, [
      [0, 4, 0.25],
      [107, 4, 0.25],
      [114, 15, 0.88],
      [125, 10, 0.77],
      [131, -7, 0.52],
    ]);
    for (let j = 0; j < 10; j++) {
      const a = 2.51 + j * 0.49;
      stroke(
        m,
        x + Math.cos(a) * 75,
        -83 + Math.sin(a) * 75,
        x + Math.cos(a) * 98,
        -83 + Math.sin(a) * 98,
        -155,
        11,
        0.88,
      );
    }
    stroke(m, x, -83, x + (x < 0 ? -48 : 55), -139, -153, 12, 0.87);
  }
  rod(m, [0, 38, -197], [0, 38, 146], 95, 0.54);
  const wheel = m.vertices.length;
  ring(m, 0, 0, 0, 323, 47, 0.67);
  for (const [x, y] of [
    [-307, -60],
    [307, -60],
    [0, 305],
  ] as const) {
    rod(m, [0, 0, -28], [x, y, 0], 52, 0.71);
    rod(m, [0, 0, 12], [x * 0.93, y * 0.93, 38], 18, 0.37);
  }
  dial(m, 0, 0, 8, [
    [0, 76, 0.54],
    [85, 76, 0.53],
    [90, 80, 0.87],
    [107, 77, 0.8],
    [125, 39, 0.67],
    [127, -43, 0.61],
    [0, -43, 0.59],
  ]);
  for (const x of [-201, 201]) {
    box(m, x - 34, -63, 58, 68, 67, 20, 0.36);
    for (let j = 0; j < 2; j++)
      box(m, x - 22, -54 + j * 25, 59, 44, 13, 0, 0.86);
  }
  box(m, -28, -377, 37, 56, 87, 60, 0.29);
  turn(m, wheel, (x, y, z) => [
    x,
    y * 0.94 + z * 0.34 + 31,
    z * 0.94 - y * 0.34 + 112,
  ]);
  return m;
}
