import { Mesh } from "../../lattice/mesh";
import { box, frame, stroke } from "../../lattice/parts";
import { plate } from "./solids";

export function agentCanvas() {
  const m = new Mesh();
  // Offset the layers in-plane as well so they separate in the article view.
  for (const layer of [-1, 0, 1]) {
    const x = -300 + layer * 58,
      y = -236 + layer * 42,
      z = layer * 148;
    box(m, x, y, z, 600, 472, 24, 0.36 - layer * 0.19, 0.58, 0.84);
    frame(m, x, y, z + 1, 600, 472, 17, 0.82);
  }

  // A selected vector path and four square transform handles.
  frame(m, -157, -111, 151, 430, 306, 13, 0.64);
  for (const x of [-150, 266])
    for (const y of [-104, 188]) {
      box(m, x - 28, y - 28, 158, 56, 56, 6, 0.96);
      box(m, x - 11, y - 11, 159, 22, 22, 0, 0.12);
    }
  const wave = (t: number) => 42 - 84 * Math.sin(t * Math.PI * 2);
  for (let i = 0; i < 36; i++) {
    const x = -105 + 9 * i;
    stroke(m, x, wave(i / 36), x + 9, wave((i + 1) / 36), 155, 34, 0.96);
  }

  // The raised pointer crosses the lower-right edge of the selection.
  plate(
    m,
    [
      [146, 76],
      [345, 204],
      [254, 217],
      [182, 298],
    ],
    222,
    28,
    0.97,
  );
  plate(
    m,
    [
      [210, 203],
      [265, 180],
      [335, 326],
      [279, 351],
    ],
    221,
    26,
    0.97,
  );
  return m;
}
