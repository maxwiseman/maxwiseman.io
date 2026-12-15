import { Mesh } from "../lattice/mesh";
import { box } from "../lattice/parts";

export const layers = {
  yaw: -0.78,
  pitch: 0.47,
  scale: 1,
  x: 500,
  y: 500,
  build(spacing = 198) {
    const mesh = new Mesh();
    for (const i of [-1, 0, 1]) {
      const y = i * spacing - 34;
      box(mesh, -322, y, 322, 644, 68, 644, 0.92, 0.42, 0.68);
      mesh.grid(12, 12, (u, v) => [
        (u - 0.5) * 644,
        y - 1,
        (v - 0.5) * 644,
        0.22 + (0.58 * (u + v)) / 2,
      ]);
    }
    return mesh;
  },
};
