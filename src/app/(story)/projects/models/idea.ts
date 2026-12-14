import { Mesh } from "../../lattice/mesh";
import { box, frame, stroke } from "../../lattice/parts";
import { dial, rod, ellipsoid, turn, roll, plate } from "./solids";

export function door() {
  const m = new Mesh();
  for (const x of [-253, 219])
    box(m, x, -361, 21, 34, 700, 63, 0.77, 0.54, 0.94);
  box(m, -253, -375, 21, 506, 38, 63, 0.77, 0.48);
  box(m, -272, 334, 76, 544, 29, 164, 0.74, 0.4);
  // The inside edge stays on its hinge as the door opens.
  const leaf = m.vertices.length;
  box(m, 0, -337, 14, 435, 670, 36, 0.37, 0.31, 0.92);
  for (const y of [-266, 28]) {
    frame(m, 58, y, 18, 310, 228, 18, 0.65);
    box(m, 77, y + 19, 17, 272, 190, 6, 0.22);
  }
  box(m, 368, -39, 29, 42, 89, 16, 0.87);
  rod(m, [389, 0, 20], [389, 0, 75], 13, 0.83);
  ellipsoid(m, 389, 0, 75, 25, 25, 25, 0.94);
  turn(m, leaf, (x, y, z) => [
    -218 + x * 0.63 - z * 0.777,
    y,
    x * 0.777 + z * 0.63,
  ]);
  for (const x of [65, 148, -12])
    for (const angle of [0, Math.PI / 2, 0.785, -0.785]) {
      const s = m.vertices.length;
      const length = x === 65 ? 69 : 33;
      box(m, -length, -9, -116, length * 2, 18, 16, 0.87);
      roll(m, s, angle, x, x === 65 ? -119 : x === 148 ? 83 : -245);
    }
  return m;
}
export function files() {
  const m = new Mesh();
  box(m, -354, -206, -102, 708, 526, 36, 0.74);
  plate(
    m,
    [
      [-354, -272],
      [-125, -272],
      [-62, -193],
      [-354, -193],
    ],
    -102,
    36,
    0.74,
  );
  for (let j = 0; j < 3; j++) {
    const n = m.vertices.length;
    box(m, -261, -324, 0, 522, 536, 14, 0.19, 0.51, 0.72);
    frame(m, -261, -324, 5, 522, 536, 12, 0.75);
    for (let i = 0; i < 4; i++) {
      const y = -242 + i * 100;
      frame(m, -218, y - 25, 8, 53, 53, 10, 0.83);
      stroke(m, -211, y - 9, -188, y + 12, 10, 15, 0.92);
      stroke(m, -191, y + 13, -151, y - 42, 10, 15, 0.92);
      box(m, -112, y - 9, 8, 288 - i * 34, 19, 4, 0.66);
    }
    roll(m, n, (j - 1) * 0.15, 0, 0, -62 + 60 * j);
  }
  const cover = m.vertices.length;
  box(m, -354, -25, 0, 708, 344, 34, 0.52, 0.27, 0.79);
  box(m, -350, -24, 2, 700, 20, 4, 0.9);
  box(m, -258, 68, 8, 232, 82, 8, 0.1);
  for (const y of [91, 119])
    box(m, -231, y, 12, y === 91 ? 170 : 112, 12, 5, 0.89);
  turn(m, cover, (x, y, z) => [x, y, z + 132 - 0.32 * (y - 319)]);
  return m;
}
export function robot() {
  const m = new Mesh();
  box(m, -288, -213, 141, 576, 444, 289, 0.42, 0.25, 0.79);
  box(m, -246, -139, 153, 492, 218, 26, 0.89);
  for (const x of [-128, 128]) {
    dial(m, x, -35, 160, [
      [0, 18, 0.07],
      [58, 18, 0.07],
      [68, 6, 0.5],
      [68, 0, 0.8],
    ]);
    box(m, x - 17, -63, 182, 34, 61, 7, 0.93);
  }
  box(m, -117, 129, 151, 234, 40, 13, 0.84);
  for (const x of [-70, 0, 70]) box(m, x - 7, 129, 156, 14, 40, 7, 0.1);
  for (const a of [-1, 1]) {
    box(m, a * 333 - 42, -107, 77, 84, 213, 175, 0.63, 0.34, 0.9);
    box(m, a * 337 - 49, 93, 77, 98, 32, 166, 0.71);
  }
  rod(m, [0, -209, 0], [0, -364, 0], 17, 0.79);
  ellipsoid(m, 0, -370, 0, 46, 46, 46, 0.87);
  box(m, -118, 232, 81, 236, 88, 159, 0.72);
  box(m, -210, 290, 139, 420, 49, 267, 0.54);
  return m;
}
