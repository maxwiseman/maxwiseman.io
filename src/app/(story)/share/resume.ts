import { Mesh } from "../lattice/mesh";
import { box, stroke } from "../lattice/parts";
import { plate, roll } from "../projects/models/solids";

// Keep the folded corner, wide name and two columns visible at message size.
export function paper() {
  const mesh = new Mesh();
  const edge: [number, number][] = [
    [-284, -366],
    [110, -366],
    [284, -192],
    [284, 366],
    [-284, 366],
  ];
  plate(mesh, edge, 0, 24, 0.21);
  for (const [i, [x, y]] of edge.entries()) {
    const [a, b] = edge[(i + 1) % edge.length]!;
    stroke(mesh, x, y, a, b, 2, 16, 0.85);
  }
  plate(
    mesh,
    [
      [110, -366],
      [284, -192],
      [110, -192],
    ],
    20,
    18,
    0.69,
  );
  box(mesh, -224, -288, 5, 270, 47, 0, 0.95);
  box(mesh, -224, -211, 5, 170, 20, 0, 0.61);
  for (let i = 0; i < 3; i++) {
    const y = -110 + i * 144;
    box(mesh, -224, y, 5, 94, 29, 0, 0.86);
    box(mesh, -82, y, 5, 300, 22, 0, 0.75);
    box(mesh, -82, y + 50, 5, 210 + i * 34, 20, 0, 0.59);
    box(mesh, -82, y + 92, 5, 180 - i * 39, 16, 0, 0.47);
  }
  roll(mesh, 0, 0.2);
  return mesh;
}
