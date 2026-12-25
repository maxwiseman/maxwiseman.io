import { Mesh, tau } from "../../lattice/mesh";
import { box, frame, stroke } from "../../lattice/parts";
import { dial, ring, rod, turn } from "./solids";

export function stage() {
  const m = new Mesh();
  // A roll-down screen on a folding tripod.
  rod(m, [0, -140, -55], [0, 260, -55], 23, 0.78);
  for (const x of [-250, 250, 0])
    rod(m, [0, 202, -55], [x, 374, x === 0 ? -260 : 110], 19, 0.88);
  box(m, -360, -332, 0, 720, 465, 14, 0.12);
  for (const y of [-332, 133]) rod(m, [-385, y, 0], [385, y, 0], 22, 0.89);

  // The circular motion deck, including its period control.
  for (const x of [-115, 115]) rod(m, [0, -133, 14], [x, 31, 14], 12, 0.8);
  ring(m, 0, -133, 29, 139, 11, 0.88);
  for (let i = 0; i < 10; i++) {
    const angle = (i * tau) / 10;
    const x = 139 * Math.cos(angle),
      y = -133 + 139 * Math.sin(angle);
    rod(m, [0, -133, 24], [x, y, 24], 6, 0.65);
    rod(m, [x, y, 41], [x, y + 26, 41], 6, 0.86);
    box(m, x - 22, y + 18, 62, 44, 32, 36, 0.93);
  }
  dial(m, 0, -133, 34, [
    [0, 0, 0.8],
    [29, 0, 0.9],
    [29, 22, 0.86],
    [0, 22, 0.6],
  ]);
  box(m, -284, 72, 15, 568, 14, 9, 0.63);
  dial(m, 117, 79, 20, [
    [0, 0, 0.9],
    [28, 0, 0.8],
    [28, 20, 0.95],
    [0, 20, 0.96],
  ]);
  return m;
}

export function chalk() {
  const m = new Mesh();
  // The two sides of the planner meet at a shallow fold.
  for (const side of [-1, 1]) {
    const start = m.vertices.length;
    const x = side < 0 ? -365 : 9;
    box(m, x - 7, -285, -38, 370, 570, 25, 0.83);
    box(m, x, -272, 0, 356, 544, 38, 0.13, 0.48, 0.58);
    box(m, x + 51, -225, 3, 201, 25, 2, 0.86);
    if (side < 0) {
      for (let i = 0; i < 4; i++) {
        const y = -149 + i * 98;
        frame(m, x + 47, y, 4, 46, 46, 10, 0.82);
        if (i < 2) {
          stroke(m, x + 55, y + 12, x + 72, y + 33, 6, 12, 0.95);
          stroke(m, x + 72, y + 33, x + 107, y - 9, 6, 12, 0.95);
        }
        box(m, x + 123, y + 5, 4, 172, 14, 2, 0.82);
        box(m, x + 123, y + 36, 4, 120, 11, 2, 0.52);
      }
    } else {
      frame(m, 65, -162, 4, 240, 187, 13, 0.76);
      for (const x of [135, 235]) {
        dial(m, x, -105, 6, [
          [0, 0, 0.82],
          [28, 0, 0.82],
          [28, 9, 0.9],
          [0, 9, 0.7],
        ]);
        for (let i = 0; i < 3; i++)
          box(m, x - 6, -61 + 23 * i, 6, 12, 13, 3, 0.76);
      }
      for (let i = 0; i < 4; i++) box(m, 65, 70 + i * 43, 4, 226, 12, 3, 0.66);
    }
    turn(m, start, (x, y, z) => [
      x * 0.96 - z * 0.28 * side,
      y,
      Math.abs(x) * 0.28 + z * 0.96,
    ]);
  }
  for (let i = -3; i <= 3; i++) {
    const start = m.vertices.length;
    ring(m, 0, 0, 0, 42, 10, 0.92);
    turn(m, start, (x, y, z) => [x, i * 72 + z, y]);
  }
  // Pencil laid across the bottom corner of the worksheet.
  const start = m.vertices.length;
  dial(
    m,
    0,
    0,
    0,
    [
      [0, -206, 0.98],
      [10, -175, 0.93],
      [11, -174, 0.24],
      [32, -120, 0.38],
      [32, -119, 0.87],
      [32, 182, 0.68],
      [33, 183, 0.95],
      [33, 212, 0.93],
      [32, 213, 0.4],
      [32, 255, 0.48],
      [0, 255, 0.4],
    ],
    8,
  );
  turn(m, start, (x, y, z) => [
    240 + 0.75 * x + 0.66 * z,
    160 + 0.66 * x - 0.75 * z,
    157 + y,
  ]);
  return m;
}
