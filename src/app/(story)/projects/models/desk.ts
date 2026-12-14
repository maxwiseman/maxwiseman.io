import { Mesh, tau } from "../../lattice/mesh";
import { box, frame, stroke } from "../../lattice/parts";
import { dial, ellipsoid, plate, ring, rod, roll, turn } from "./solids";

export function microphone() {
  const m = new Mesh();
  const foot = m.vertices.length;
  dial(m, 0, 0, 0, [
    [0, 0, 0.4],
    [184, 0, 0.81],
    [184, 25, 0.61],
    [157, 46, 0.35],
    [0, 46, 0.25],
  ]);
  turn(m, foot, (x, y, z) => [x, 382 - z, y]);
  rod(m, [0, 135, 0], [0, 355, 0], 28, 0.58);
  // Cradle and swivelling capsule.
  m.grid(36, 10, (u, v) => {
    const a = u * Math.PI,
      b = v * tau;
    return [
      Math.cos(a) * (212 + 19 * Math.cos(b)),
      2 + Math.sin(a) * (212 + 19 * Math.cos(b)),
      19 * Math.sin(b),
      0.8 + 0.16 * Math.cos(b),
    ];
  });
  for (const side of [-1, 1]) {
    rod(m, [side * 212, -128, 0], [side * 212, 4, 0], 19, 0.79);
    rod(m, [side * 146, -96, 0], [side * 232, -96, 0], 35, 0.65);
  }
  const capsule = m.vertices.length;
  m.lathe(30, (u, c, s) => {
    const a = Math.PI * (u - 0.5);
    const y = 230 * Math.sin(a),
      r = 158 * Math.pow(Math.cos(a), 0.58);
    return [r * c, y, r * s, 0.59 + 0.19 * c + 0.14 * Math.sin(a)];
  });
  for (let j = -3; j <= 2; j++) {
    const y = 42 * j;
    for (const side of [-1, 1]) {
      m.grid(16, 1, (u, v) => {
        const a = side * (0.13 + 1.03 * u);
        const height = y + v * 20,
          r = 164 * Math.pow(1 - (height / 230) ** 2, 0.29);
        return [r * Math.sin(a), height, r * Math.cos(a), 0.95];
      });
    }
  }
  box(m, -24, 140, 147, 48, 28, 18, 0.12);
  turn(m, capsule, (x, y, z) => [
    x,
    -109 + y * 0.98 + z * 0.198,
    z * 0.98 - y * 0.198,
  ]);
  return m;
}

export function alarm() {
  const m = new Mesh();
  dial(m, 0, 0, 0, [
    [0, -98, 0.36],
    [276, -98, 0.66],
    [311, -63, 0.83],
    [311, 65, 0.65],
    [282, 95, 0.85],
    [249, 98, 0.67],
    [242, 83, 0.32],
    [0, 83, 0.12],
  ]);
  ring(m, 0, 0, 101, 271, 14, 0.89);
  for (let k = 0; k < 12; k++) {
    const start = m.vertices.length;
    box(m, -10, -223, 91, 20, k % 3 === 0 ? 53 : 27, 7, 0.91);
    roll(m, start, (tau * k) / 12);
  }
  stroke(m, 0, 0, -103, -63, 104, 29, 0.91);
  stroke(m, 0, 0, 129, -124, 108, 22, 0.88);
  ellipsoid(m, 0, 0, 121, 25, 25, 22, 0.83);
  for (const side of [-1, 1]) {
    rod(m, [side * 163, 225, 0], [side * 231, 357, 0], 25, 0.79);
    rod(m, [side * 162, -176, 0], [side * 257, -331, 0], 18, 0.78);
    const bell = m.vertices.length;
    m.lathe(18, (u, c, s) => {
      const a = (u * Math.PI) / 2;
      return [
        152 * c * Math.cos(a),
        -109 * Math.sin(a),
        144 * s * Math.cos(a),
        0.57 + 0.22 * c - 0.14 * u,
      ];
    });
    rod(m, [0, -9, 0], [0, 11, 0], 153, 0.83);
    roll(m, bell, side * 0.61, side * 227, -283);
  }
  rod(m, [0, -291, 0], [0, -379, 0], 14, 0.74);
  box(m, -45, -378, 22, 90, 27, 44, 0.84);
  return m;
}

export function envelope() {
  const m = new Mesh();
  plate(
    m,
    [
      [-365, -40],
      [0, -344],
      [365, -40],
      [365, 286],
      [-365, 286],
    ],
    -26,
    43,
    0.74,
  );
  const paper = m.vertices.length;
  box(m, -289, -249, 16, 578, 478, 15, 0.16, 0.12, 0.47);
  frame(m, -289, -249, 19, 578, 478, 12, 0.54);
  for (let i = 0; i < 5; i++)
    box(
      m,
      -228,
      -190 + i * 59,
      26,
      i === 0 ? 211 : i === 4 ? 281 : 450,
      i === 0 ? 32 : 16,
      4,
      i === 0 ? 0.85 : 0.57,
    );
  roll(m, paper, -0.09, 0, -14);
  for (const side of [-1, 1])
    plate(
      m,
      [
        [side * 365, -43],
        [0, 212],
        [side * 365, 290],
      ],
      51,
      55,
      0.53,
    );
  plate(
    m,
    [
      [-365, 292],
      [0, 66],
      [365, 292],
    ],
    66,
    46,
    0.34,
  );
  for (const side of [-1, 1]) {
    stroke(m, side * 365, 292, 0, 66, 69, 16, 0.76);
    stroke(m, side * 365, -41, side * 97, 151, 64, 15, 0.82);
  }
  return m;
}

export function processor() {
  const m = new Mesh();
  for (const angle of [0, 1, 2, 3]) {
    const a = m.vertices.length;
    for (let j = -4; j <= 4; j++) {
      box(m, j * 59 - 15, -363, -33, 30, 113, 36, 0.6, 0.19, 0.93);
      box(m, j * 59 - 15, -387, 7, 30, 42, 75, 0.8, 0.35, 0.76);
    }
    roll(m, a, (angle * Math.PI) / 2);
  }
  box(m, -290, -290, 53, 580, 580, 154, 0.72, 0.43, 0.9);
  box(m, -209, -209, 82, 418, 418, 34, 0.2, 0.36, 0.91);
  frame(m, -241, -241, 60, 482, 482, 13, 0.91);
  dial(m, -261, -259, 55, [
    [0, 4, 0.11],
    [17, 4, 0.11],
    [17, 0, 0.4],
  ]);
  // An engraved AI mark on the lid.
  const glyph = [
    "01110 111",
    "11011 010",
    "11011 010",
    "11111 010",
    "11011 010",
    "11011 111",
  ];
  for (const [j, s] of glyph.entries())
    for (const [i, c] of [...s].entries())
      if (c === "1") box(m, i * 33 - 149, j * 42 - 126, 87, 33, 42, 5, 0.91);
  return m;
}
