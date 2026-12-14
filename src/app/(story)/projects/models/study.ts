import { Mesh, tau } from "../../lattice/mesh";
import { box, frame, stroke } from "../../lattice/parts";
import { plate, roll, ellipsoid, rod } from "./solids";

export function cap() {
  const m = new Mesh();
  m.lathe(8, (u, c, s) => [
    c * (222 + 16 * u),
    -148 + u * (268 + 38 * Math.cos(2 * Math.atan2(s, c))),
    s * (222 + 16 * u),
    0.54 + 0.25 * c + 0.21 * u,
  ]);
  box(m, -335, -145, 335, 670, 40, 670, 0.79, 0.32, 0.9);
  ellipsoid(m, 0, -151, 0, 36, 22, 36, 0.86);
  rod(m, [0, -160, 0], [262, -160, 326], 10, 0.83);
  rod(m, [262, -160, 326], [267, 105, 348], 11, 0.87);
  ellipsoid(m, 267, 105, 348, 26, 36, 26, 0.78);
  for (let i = -3; i <= 3; i++)
    rod(
      m,
      [267 + i * 5, 113, 348],
      [267 + 13 * i, 242, 349],
      9,
      i % 2 ? 0.88 : 0.57,
    );
  return m;
}

export function cards() {
  const m = new Mesh();
  for (let i = 0; i < 3; i++) {
    const start = m.vertices.length;
    box(m, -275, -215, 16, 550, 430, 31, i === 2 ? 0.18 : 0.41);
    frame(m, -275, -215, 19, 550, 430, 18, 0.83);
    if (i === 2) {
      const path = [
        [-74, -71],
        [-74, -114],
        [-30, -143],
        [52, -143],
        [95, -105],
        [95, -49],
        [8, 12],
        [8, 52],
      ];
      for (let n = 1; n < path.length; n++) {
        const [x, y] = path[n - 1]!,
          [a, b] = path[n]!;
        stroke(m, x!, y!, a!, b!, 26, 49, 0.89);
        box(m, x! - 18, y! - 18, 27, 36, 36, 6, 0.9);
      }
      box(m, -18, 89, 27, 52, 53, 7, 0.9);
    }
    roll(m, start, (i - 1) * 0.245, (i - 1) * 78, (i - 1) * 98, 75 * (i - 1));
  }
  return m;
}

export function gift() {
  const m = new Mesh();
  box(m, -254, -142, 250, 508, 418, 500, 0.32, 0.14, 0.65);
  box(m, -273, -195, 268, 546, 108, 536, 0.49, 0.16, 0.79);
  for (const side of [-1, 1]) {
    box(m, -37, -114, side * 252 + 6, 74, 390, 13, 0.79);
    box(m, side * 251 - 5, -114, 38, 12, 390, 76, 0.82);
    box(m, -39, -199, side * 268 + 6, 78, 114, 12, 0.87);
    box(m, side * 274 - 6, -199, 40, 12, 114, 80, 0.81);
    const start = m.vertices.length;
    m.grid(40, 4, (u, v) => [
      side * (90 + 114 * Math.cos(tau * u)),
      59 * Math.sin(tau * u),
      v * 86 - 43,
      0.55 + 0.3 * Math.sin(tau * u),
    ]);
    roll(m, start, -side * 0.55, side * 24, -221);
  }
  box(m, -40, -201, 268, 80, 10, 536, 0.66);
  box(m, -269, -203, 40, 538, 13, 80, 0.73);
  ellipsoid(m, 0, -223, 0, 60, 43, 59, 0.91);
  return m;
}

export function shirt() {
  const m = new Mesh();
  // Separate wedge-shaped sleeves keep a real edge as the shirt turns.
  plate(
    m,
    [
      [-178, -226],
      [-72, -257],
      [72, -257],
      [178, -226],
      [181, 312],
      [-181, 312],
    ],
    32,
    68,
    0.47,
  );
  for (const d of [-1, 1]) {
    plate(
      m,
      [
        [d * 170, -226],
        [d * 369, -89],
        [d * 290, 68],
        [d * 156, 3],
      ],
      30,
      64,
      0.54,
    );
    stroke(m, d * 347, -104, d * 268, 54, 35, 16, 0.91);
    rod(m, [d * 175, -217, -26], [0, -304, -19], 14, 0.71);
  }
  rod(m, [0, -301, -19], [0, -333, -19], 14, 0.7);
  for (let i = 0; i < 20; i++) {
    const p = (n: number): [number, number, number] => [
      48 * Math.cos(Math.PI * (0.5 + n / 13)),
      -378 + 48 * Math.sin(Math.PI * (0.5 + n / 13)),
      -19,
    ];
    rod(m, p(i), p(i + 1), 13, 0.7);
  }
  m.grid(24, 1, (u, v) => [
    (71 + v * 19) * Math.cos(u * Math.PI),
    -252 + (55 + v * 19) * Math.sin(u * Math.PI),
    36,
    0.93,
  ]);
  plate(
    m,
    [
      [57, -105],
      [143, -105],
      [143, -21],
      [100, 0],
      [57, -21],
    ],
    40,
    10,
    0.86,
  );
  box(m, 64, -90, 43, 72, 10, 3, 0.16);
  box(m, -181, 275, 34, 362, 12, 4, 0.85);
  return m;
}
