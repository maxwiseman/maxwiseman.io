import { Mesh } from "../../lattice/mesh";
import { box, frame } from "../../lattice/parts";
import { turn } from "./solids";

// Each half follows a shallow curve from the fold to the outer edge.
export function newspaper() {
  const m = new Mesh();
  for (const dir of [-1, 1]) {
    const page = m.vertices.length;
    const left = dir < 0 ? -422 : 4;
    for (let i = 3; i >= 0; i--) {
      const z = -i * 14;
      box(
        m,
        left + dir * i * 5,
        -313 + i * 7,
        z,
        415,
        626,
        13,
        0.13,
        0.45,
        0.54,
      );
      frame(m, left + dir * i * 5, -313 + i * 7, z + 1, 415, 626, 8, 0.47);
    }
    const x = left + 36;
    box(m, x, -268, 3, 342, 12, 0, 0.92);
    box(m, x, -153, 3, 342, 9, 0, 0.78);
    if (dir < 0) {
      frame(m, x, -237, 4, 66, 65, 15, 0.95);
      for (const [i, w] of [25, 30, 29, 22, 24, 31, 26].entries()) {
        box(m, x + 78 + i * 39, -235, 4, w, 61, 0, 0.83);
        if (i % 3 !== 1)
          box(m, x + 78 + i * 39, -210, 6, w * 0.68, 12, 0, 0.07);
      }
      // Cover image, a ringed planet in a field of sparse stars.
      box(m, x, -116, 4, 342, 184, 0, 0.74);
      m.lathe(6, (u, c, s) => [
        x + 172 + 69 * u * c,
        -22 + 69 * u * s,
        6,
        0.13 + 0.32 * u * c + 0.1 * u * s,
      ]);
      const band = m.vertices.length;
      m.lathe(1, (u, c, s) => [
        (85 + 40 * u) * c,
        (19 + 12 * u) * s,
        6 + s * 2,
        0.16,
      ]);
      turn(m, band, (a, b, z) => [
        x + 172 + a * 0.96 + b * 0.26,
        -22 + b * 0.96 - a * 0.26,
        z,
      ]);
      for (let i = 0; i < 10; i++)
        box(m, x + 14 + i * 31, -106 + ((i * 29) % 146), 5, 9, 9, 0, 0.04);
    } else {
      box(m, x, -241, 3, 327, 26, 0, 0.79);
      box(m, x, -201, 3, 228, 26, 0, 0.86);
      for (const col of [0, 1])
        for (let j = 0; j < 7; j++)
          box(
            m,
            x + col * 181,
            -115 + j * 26,
            4,
            j === 6 ? 95 : 159,
            11,
            0,
            0.64,
          );
    }
    for (let col = 0; col < 3; col++)
      for (let j = 0; j < 7; j++)
        box(m, x + col * 119, 101 + 25 * j, 4, j === 6 ? 58 : 103, 11, 0, 0.66);
    // Angle both the page and its printed details around the fold.
    turn(m, page, (a, b, z) => [
      a,
      b + 0.045 * Math.abs(a),
      z + 0.22 * Math.abs(a),
    ]);
  }
  return m;
}
