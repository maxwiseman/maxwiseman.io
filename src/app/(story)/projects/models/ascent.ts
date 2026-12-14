import { Mesh, tau } from "../../lattice/mesh";
import { box } from "../../lattice/parts";
import { dial, ring, rod, turn, type XYZ } from "./solids";

export function antenna() {
  const m = new Mesh();
  box(m, -223, 343, 196, 446, 50, 392, 0.83, 0.43, 0.72);
  box(m, -173, 302, 152, 346, 41, 304, 0.53, 0.3, 0.84);
  for (const d of [-1, 1]) {
    box(m, d * 129 - 30, 3, 78, 60, 309, 156, 0.59, 0.33, 0.86);
    rod(m, [d * 126, 111, 60], [d * 128, 300, 136], 20, 0.75);
    rod(m, [d * 126, 111, -60], [d * 128, 300, -136], 20, 0.75);
  }
  rod(m, [-185, 18, 0], [185, 18, 0], 76, 0.65);
  rod(m, [0, 17, 0], [0, -129, 0], 90, 0.71);
  // A shallow parabolic collector with a raised rim, radial stays and a feed.
  const start = m.vertices.length;
  m.grid(72, 20, (u, v) => {
    const a = u * tau;
    return [
      v * 349 * Math.cos(a),
      v * 349 * Math.sin(a),
      v * v * 150,
      0.22 + 0.22 * v + 0.088 * Math.sin(a) + 0.066 * Math.cos(a),
    ];
  });
  ring(m, 0, 0, 150, 349, 12, 0.84);
  for (let i = 0; i < 16; i++) {
    const angle = (i * tau) / 16;
    const pt = (t: number): XYZ => [
      t * 349 * Math.cos(angle),
      t * 349 * Math.sin(angle),
      t * t * 150 + 2,
    ];
    for (let j = 0; j < 6; j++) rod(m, pt(j / 6), pt((j + 1) / 6), 4.1, 0.6);
    if (i % 4 === 2) rod(m, pt(0.94), [0, 0, 352], 9, 0.82);
  }
  for (const v of [0.33, 0.66]) ring(m, 0, 0, 150 * v * v, v * 349, 3.8, 0.62);
  dial(m, 0, 0, 0, [
    [0, 12, 0.9],
    [74, 12, 0.84],
    [74, 6, 0.37],
    [91, 5, 0.8],
    [96, -11, 0.71],
    [54, -61, 0.81],
    [0, -68, 0.84],
  ]);
  dial(m, 0, 0, 333, [
    [0, -29, 0.92],
    [46, -29, 0.62],
    [46, 28, 0.81],
    [35, 30, 0.35],
    [35, 70, 0.79],
    [0, 70, 0.9],
  ]);
  const t = 0.54;
  turn(m, start, (x, y, z) => [
    x,
    y * Math.cos(t) - z * Math.sin(t) - 106,
    y * Math.sin(t) + z * Math.cos(t),
  ]);
  return m;
}
