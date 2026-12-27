import { Mesh } from "../../lattice/mesh";
import { box, frame } from "../../lattice/parts";
import { ellipsoid, plate, rod, roll } from "./solids";

export function cardstock() {
  const m = new Mesh();
  // The file is open at the top so you can see between the dividers.
  box(m, -296, 26, -184, 592, 276, 26, 0.7);
  for (const x of [-296, 270])
    box(m, x, 26, 210, 26, 276, 420, 0.65, 0.3, 0.76);

  for (let i = 0; i < 3; i++) {
    const y = -240 + i * 94;
    const z = -148 + i * 126;
    const x = -250 + i * 170;
    box(m, -253, y, z, 506, 270 - y, 14, 0.19, 0.55, 0.6);
    plate(
      m,
      [
        [x, y],
        [x + 15, y - 60],
        [x + 133, y - 60],
        [x + 148, y],
      ],
      z,
      14,
      0.78,
    );
    box(m, x + 33, y - 35, z + 2, 82, 11, 1, 0.1);
    for (let j = 0; j < 3; j++)
      box(
        m,
        -248,
        y + 20 + j * 12,
        z + 28 + j * 30,
        496,
        215 - y,
        18,
        0.12,
        0.45,
        0.56,
      );
  }

  box(m, -296, 26, 220, 592, 276, 27, 0.47);
  box(m, -305, 23, 229, 610, 23, 44, 0.86);
  box(m, -305, 284, 229, 610, 23, 44, 0.84);
  box(m, -139, 78, 230, 278, 88, 10, 0.09);
  frame(m, -139, 78, 232, 278, 88, 14, 0.9);
  box(m, -73, 116, 233, 146, 13, 1, 0.72);
  for (const x of [-82, 82]) rod(m, [x, 213, 220], [x, 213, 275], 17, 0.74);
  rod(m, [-99, 213, 275], [99, 213, 275], 21, 0.93);
  return m;
}

export function folio() {
  const m = new Mesh();
  // Two rails follow the arch, one at either edge of the headband.
  for (const z of [-40, 40]) {
    const point = (i: number): [number, number, number] => {
      const a = (i * Math.PI) / 24;
      return [309 * Math.cos(a), -42 - 304 * Math.sin(a), z];
    };
    for (let i = 0; i < 24; i++) rod(m, point(i), point(i + 1), 24, 0.83);
  }
  for (const side of [-1, 1]) {
    box(m, side * 309 - 20, -46, 56, 40, 185, 112, 0.55);
    const start = m.vertices.length;
    ellipsoid(m, side * 21, 0, 0, 76, 157, 123, 0.8);
    ellipsoid(m, side * 77, 0, 0, 32, 98, 90, 0.43);
    ellipsoid(m, -side * 43, 0, 0, 45, 143, 116, 0.95);
    roll(m, start, side * 0.22, side * 283, 139);
  }

  plate(
    m,
    [
      [-152, -173],
      [67, -173],
      [152, -88],
      [152, 265],
      [-152, 265],
    ],
    27,
    21,
    0.13,
  );
  plate(
    m,
    [
      [67, -173],
      [152, -88],
      [67, -88],
    ],
    37,
    10,
    0.69,
  );
  for (const y of [-109, -70, -31, 196])
    box(m, -111, y, 31, y < -80 ? 132 : 222, 14, 4, 0.66);
  [34, 86, 54, 154, 101, 46, 88, 58, 25].forEach((h, i) =>
    box(m, -112 + i * 26, 86 - h / 2, 38, 16, h, 11, 0.93),
  );
  return m;
}
