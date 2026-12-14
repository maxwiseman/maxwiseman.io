import { Mesh } from "../../lattice/mesh";
import { box, frame } from "../../lattice/parts";
import { dial, rod, ellipsoid, turn, roll, plate } from "./solids";

export function frog() {
  const m = new Mesh();
  ellipsoid(m, 0, 71, -54, 235, 178, 289, 0.51);
  for (const side of [-1, 1]) {
    const x = 210 * side;
    ellipsoid(m, x, 140, -93, 139, 113, 185, 0.74);
    ellipsoid(m, x * 1.1, 211, -76, 140, 70, 207, 0.56);
    for (const j of [-1, 0, 1]) {
      const end = side * (348 + 40 * j);
      rod(m, [side * 281, 224, 30], [end, 249, 140 - 60 * j], 14, 0.7);
      ellipsoid(m, end, 250, 139 - 60 * j, 24, 12, 24, 0.83);
    }
  }
  for (const side of [-1, 1]) {
    rod(m, [side * 96, 65, 39], [side * 158, 255, 247], 37, 0.61);
    for (const j of [-1, 0, 1]) {
      const x = side * (180 + 65 * j);
      rod(
        m,
        [side * 159, 251, 239],
        [x, 256, 336 - Math.abs(j) * 29],
        14,
        0.61,
      );
      ellipsoid(m, x, 255, 336 - Math.abs(j) * 29, 24, 17, 25, 0.84);
    }
  }
  ellipsoid(m, 0, -43, 118, 277, 157, 208, 0.48);
  ellipsoid(m, 0, 18, 154, 226, 105, 168, 0.25);
  for (const side of [-1, 1]) {
    const x = 157 * side;
    ellipsoid(m, x, -146, 135, 107, 115, 111, 0.59);
    ellipsoid(m, x, -153, 195, 79, 78, 62, 0.08);
    ellipsoid(m, x, -149, 235, 54, 54, 35, 0.95);
    ellipsoid(m, x - 10, -166, 266, 14, 16, 9, 0.04);
    ellipsoid(m, side * 41, -61, 322, 12, 8, 7, 0.9);
  }
  m.grid(35, 1, (t, v) => {
    const x = (2 * t - 1) * 180;
    return [x, 21 - x * x * 0.001 + v * 13, 333 - x * x * 0.00183, 0.91];
  });
  return m;
}

export function branch() {
  const m = new Mesh();
  rod(m, [-182, -203, 0], [-182, 231, 0], 43, 0.65);
  for (let i = 0; i < 24; i++) {
    function at(t: number): [number, number, number] {
      const h = (t * Math.PI) / 2;
      return [
        -182 + 364 * Math.sin(h),
        100 - 298 * (1 - Math.cos(h)),
        110 * Math.sin(2 * h),
      ];
    }
    rod(m, at(i / 24), at((i + 1) / 24), 38, 0.69);
  }
  for (const [x, y] of [
    [-182, -246],
    [-182, 246],
    [181, -246],
  ] as const) {
    dial(m, x, y, 0, [
      [0, -59, 0.35],
      [119, -59, 0.49],
      [119, 40, 0.67],
      [98, 70, 0.89],
      [67, 70, 0.9],
      [58, 61, 0.51],
      [58, 42, 0.12],
      [0, 42, 0.12],
    ]);
  }
  return m;
}

export function conversation() {
  const m = new Mesh();
  for (let i = 0; i < 2; i++) {
    const start = m.vertices.length,
      k = i ? 0.31 : 0.65;
    box(m, -270, -147, 35, 540, 294, 70, k);
    frame(m, -270, -147, 37, 540, 294, 16, 0.83);
    plate(
      m,
      [
        [-177, 145],
        [-46, 145],
        [-179, 266],
      ],
      35,
      70,
      0.76,
    );
    for (const x of [-116, 0, 116])
      box(m, x - 31, -32, 46, 62, 64, 15, i ? 0.9 : 0.07);
    turn(m, start, (x, y, z) => [
      i ? -x + 114 : x - 114,
      y + (i ? 98 : -171),
      z + (i ? 105 : -105),
    ]);
  }
  return m;
}
export function gavel() {
  const m = new Mesh();
  const base = m.vertices.length;
  dial(m, 0, 0, 0, [
    [0, 0, 0.62],
    [222, 0, 0.83],
    [234, 16, 0.87],
    [234, 43, 0.7],
    [216, 53, 0.4],
    [207, 64, 0.53],
    [213, 83, 0.72],
    [187, 91, 0.3],
    [0, 91, 0.31],
  ]);
  turn(m, base, (x, y, z) => [x - 98, 341 - z, y]);
  const hammer = m.vertices.length;
  rod(m, [-155, 0, 0], [431, 0, 0], 34, 0.64);
  rod(m, [156, 0, 0], [431, 0, 0], 51, 0.78);
  for (const x of [142, 415, 442])
    rod(m, [x - 10, 0, 0], [x + 10, 0, 0], 58, 0.38);
  const head = m.vertices.length;
  dial(m, 0, 0, 0, [
    [0, -206, 0.22],
    [124, -206, 0.31],
    [143, -187, 0.83],
    [143, -139, 0.78],
    [102, -126, 0.53],
    [123, -112, 0.37],
    [123, -84, 0.87],
    [109, -70, 0.55],
    [109, 70, 0.59],
    [123, 84, 0.92],
    [123, 112, 0.39],
    [102, 126, 0.46],
    [143, 139, 0.78],
    [143, 187, 0.88],
    [124, 206, 0.28],
    [0, 206, 0.24],
  ]);
  turn(m, head, (x, y, z) => [x - 170, y * 0.13 - z, y]);
  roll(m, hammer, 0.43, -24, -81);
  return m;
}
