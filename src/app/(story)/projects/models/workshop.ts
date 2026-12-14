import { Mesh, tau } from "../../lattice/mesh";
import { box } from "../../lattice/parts";
import { dial, plate, rod, roll } from "./solids";

export function gear() {
  const m = new Mesh();
  for (let i = 0; i < 12; i++) {
    const start = m.vertices.length;
    plate(
      m,
      [
        [-40, -394],
        [40, -394],
        [62, -290],
        [-62, -290],
      ],
      46,
      103,
      0.46,
    );
    if (i % 2 === 0) box(m, -35, -250, 16, 70, 165, 73, 0.59, 0.35, 0.91);
    roll(m, start, (tau * (i + 0.4)) / 12);
  }
  dial(
    m,
    0,
    0,
    0,
    [
      [217, -57, 0.87],
      [312, -57, 0.75],
      [312, 39, 0.78],
      [305, 46, 0.37],
      [229, 46, 0.47],
      [217, 35, 0.66],
      [217, -57, 0.88],
    ],
    72,
  );
  dial(m, 0, 0, 0, [
    [55, -68, 0.94],
    [111, -68, 0.6],
    [111, 67, 0.87],
    [99, 79, 0.51],
    [64, 79, 0.29],
    [55, 65, 0.81],
    [55, -68, 0.93],
  ]);
  return m;
}

export function football() {
  const m = new Mesh();
  const radius = (x: number) =>
    234 * Math.pow(Math.max(0, 1 - (x / 408) ** 2), 0.79);
  m.lathe(
    56,
    (t, c, s) => {
      const x = (t - 0.5) * 816,
        r = radius(x);
      const band = Math.abs(Math.abs(t - 0.5) - 0.34) < 0.037;
      return [x, c * r, s * r, band ? 0.11 : 0.66 + 0.18 * c - 0.09 * s];
    },
    48,
  );
  // Follow the ball's curvature with a raised seam and seven cross laces.
  const surface = (
    x: number,
    a: number,
    offset: number,
  ): [number, number, number] => [
    x,
    (radius(x) + offset) * Math.sin(a),
    (radius(x) + offset) * Math.cos(a),
  ];
  for (let i = -5; i < 5; i++)
    rod(
      m,
      surface(32 * i, -0.31, 4),
      surface(32 * (i + 1), -0.31, 4),
      16,
      0.92,
    );
  for (let j = -3; j <= 3; j++) {
    const x = 44 * j;
    for (let i = -2; i < 2; i++) {
      const a = -0.31 + i * 0.134;
      rod(m, surface(x, a, 21), surface(x, a + 0.134, 21), 11, 0.09);
    }
  }
  roll(m, 0, -0.51);
  return m;
}
