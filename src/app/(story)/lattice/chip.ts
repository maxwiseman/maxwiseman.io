import { part } from "./channels";
import { Mesh } from "./mesh";
import { box, frame } from "./parts";

// The substrate, die and lid separate along the local Z axis.
export function chip() {
  const m = new Mesh();
  box(m, -323, -323, -24, 646, 646, 66, 0.6, 0.37, 0.86);
  frame(m, -302, -302, -22, 604, 604, 10, 0.95);

  m.rig(0, part.substrate);

  // Fold the leads around the package, numbered clockwise.
  for (let i = 0; i < 12; i++) {
    const x = (i - 5.5) * 47;
    for (const sign of [-1, 1]) {
      const start = m.vertices.length;
      box(m, x - 12, sign * 363 - 54, -40, 24, 108, 24, 0.88);
      box(m, x - 12, sign * 405 - 12, -62, 24, 24, 74, 0.72);
      m.rig(start, part.pin, sign < 0 ? i : 35 - i);
      const side = m.vertices.length;
      box(m, sign * 363 - 54, x - 12, -40, 108, 24, 24, 0.88);
      box(m, sign * 405 - 12, x - 12, -62, 24, 24, 74, 0.72);
      m.rig(side, part.pin, sign > 0 ? 12 + i : 47 - i);
    }
  }

  box(m, -275, -275, 28, 550, 550, 52, 0.84, 0.52, 0.95);
  for (let i = 0; i < 4; i++) {
    for (let j = 0; j < 4; j++) {
      const x = -238 + i * 122,
        y = -238 + j * 122;
      const core = m.vertices.length;
      box(m, x, y, 31, 108, 108, 3, (i + j) % 2 ? 0.38 : 0.56);
      m.rig(core, part.core, i, j);
    }
  }

  const lid = m.vertices.length;
  box(m, -256, -256, 84, 512, 512, 52, 0.24, 0.45, 0.74);
  frame(m, -242, -242, 85, 484, 484, 12, 0.64);
  box(m, -208, -208, 86, 32, 32, 2, 0.89);
  // Each bar is measured in cells of the header's 15 × 6 MW mark.
  for (const [x, y, w, h] of [
    [0, 0, 2, 6],
    [2, 1, 1, 2],
    [3, 2, 1, 2],
    [4, 1, 1, 2],
    [5, 0, 2, 6],
    [8, 0, 2, 6],
    [10, 3, 1, 2],
    [11, 2, 1, 2],
    [12, 3, 1, 2],
    [13, 0, 2, 6],
  ] as const) {
    box(
      m,
      (x - 7.5) * 27,
      (y - 3) * 27,
      98,
      w * 27,
      h * 27,
      14,
      0.99,
      0.64,
      0.76,
    );
  }
  m.rig(lid, part.chipCover);
  return m;
}
