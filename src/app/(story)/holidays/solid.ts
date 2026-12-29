import { Mesh } from "../lattice/mesh";
import { box } from "../lattice/parts";
import type { Scene } from "../lattice/scenes";
import type { Art } from "./sprites";

// Cut a drawing from solid blocks, like the monogram on the chip, so it can
// stand in for the model on the page.
export function solid(rows: Art): Scene {
  return {
    build() {
      const m = new Mesh();
      const columns = rows[0]!.length;
      const side = Math.min(104, 820 / columns);
      const depth = side * 1.7;
      rows.forEach((row, j) =>
        [...row].forEach((ink, i) => {
          if (ink === ".") return;
          // Small squares in the drawing become pale blocks, like a ribbon.
          const pale = Number(ink) < 5;
          box(
            m,
            (i - columns / 2) * side,
            (j - rows.length / 2) * side,
            depth / 2,
            side,
            side,
            depth,
            pale ? 0.12 : 0.88,
            pale ? 0.05 : 0.5,
            pale ? 0.05 : 0.34,
          );
        }),
      );
      return m;
    },
    maxRotation: 24,
    yaw: -0.4,
    pitch: 0.2,
    x: 500,
    y: 500,
    scale: 0.98,
  };
}
