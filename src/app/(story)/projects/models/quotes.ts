import { Mesh } from "../../lattice/mesh";
import { box, frame } from "../../lattice/parts";
import { dial, turn } from "./solids";

export function slate() {
  const m = new Mesh();
  box(m, -380, -127, 35, 760, 516, 74, 0.29, 0.55, 0.73);
  frame(m, -380, -115, 37, 760, 504, 17, 0.85);
  for (const x of [-125, 34]) {
    const bits = ["00111", "01100", "11000", "11111", "11111", "11111"];
    bits.forEach((line, j) =>
      [...line].forEach((c, i) => {
        if (c === "1") box(m, x + i * 21, -32 + j * 26, 47, 21, 26, 8, 0.93);
      }),
    );
  }
  for (const y of [199, 290]) box(m, -330, y, 39, 660, 10, 1, 0.82);
  for (const x of [-120, 116]) box(m, x, 202, 39, 10, 96, 1, 0.82);
  for (const moving of [false, true]) {
    const bar = m.vertices.length;
    box(m, -390, -213, 47, 780, 86, 94, 0.84, 0.53, 0.74);
    for (let i = 0; i < 6; i++) {
      m.grid(1, 1, (u, v) => [
        -379 + 128 * i + u * 66 + (moving ? 1 - v : v) * 51,
        -213 + v * 86,
        49,
        0.11,
      ]);
    }
    if (moving)
      turn(m, bar, (x, y, z) => {
        const a = -0.28,
          dx = x + 365,
          dy = y + 213;
        return [
          -365 + dx * Math.cos(a) - dy * Math.sin(a),
          -210 + dx * Math.sin(a) + dy * Math.cos(a),
          z,
        ];
      });
  }
  box(m, -390, -288, 76, 99, 177, 25, 0.66, 0.42, 0.87);
  for (const y of [-248, -157])
    dial(m, -340, y, 77, [
      [0, 5, 0.26],
      [17, 5, 0.27],
      [20, 3, 0.92],
      [22, 0, 0.85],
    ]);
  return m;
}
