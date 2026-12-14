import { Mesh } from "../../lattice/mesh";
import { box, frame, stroke } from "../../lattice/parts";
import { ellipsoid, rod, ring, turn } from "./solids";

export function arcade() {
  const m = new Mesh();
  // Stepped cabinet, recessed screen, marquee and a projecting control deck.
  box(m, -250, -356, 92, 500, 400, 310, 0.52, 0.32, 0.82);
  box(m, -264, -397, 168, 528, 108, 391, 0.85, 0.39, 0.68);
  for (const x of [-131, 0, 131]) {
    box(m, x - 28, -361, 171, 56, 23, 2, 0.04);
    box(m, x - 11, -379, 172, 22, 58, 3, 0.04);
  }
  box(m, -224, -263, 108, 448, 277, 25, 0.91);
  box(m, -200, -242, 110, 400, 234, 2, 0.13);
  frame(m, -245, 113, 188, 490, 303, 22, 0.84);
  box(m, -247, 94, 186, 494, 327, 381, 0.46, 0.36, 0.76);
  box(m, -90, 193, 207, 180, 139, 33, 0.88);
  for (const x of [-43, 43]) {
    box(m, x - 15, 214, 212, 30, 60, 8, 0.16);
    box(m, x - 16, 282, 212, 32, 20, 8, 0.39);
  }
  // A little pixel ship.
  for (const [j, n] of [1, 3, 3, 5, 7].entries())
    box(m, -n * 12, -200 + 24 * j, 115, n * 24, 24, 4, 0.96);
  for (const x of [-48, 0, 48]) box(m, x - 9, -63, 115, 18, 29, 4, 0.64);
  for (const x of [-141, 138]) {
    box(m, x - 25, -139 + x * 0.27, 114, 50, 15, 2, 0.75);
    box(m, x - 8, -155 + x * 0.27, 114, 16, 50, 2, 0.75);
  }
  box(m, -279, 40, 287, 558, 79, 480, 0.79, 0.32, 0.9);
  rod(m, [-132, 45, 214], [-158, -50, 215], 17, 0.66);
  ellipsoid(m, -158, -55, 215, 40, 40, 40, 0.85);
  for (const x of [31, 108, 188]) rod(m, [x, 43, 207], [x, 18, 207], 30, 0.77);
  return m;
}
export function gridGame() {
  const m = new Mesh();
  box(m, -342, -342, 0, 684, 684, 92, 0.16, 0.43, 0.75);
  for (const n of [-116, 98]) {
    box(m, -330, n, 21, 660, 19, 22, 0.68);
    box(m, n, -330, 21, 19, 660, 22, 0.68);
  }
  for (const [i, cell] of [..."OXX X OO "].entries()) {
    const x = ((i % 3) - 1) * 216,
      y = (Math.floor(i / 3) - 1) * 216;
    if (cell === "O") ring(m, x, y, 40, 68, 22, 0.8);
    if (cell === "X")
      for (const side of [-1, 1]) {
        const st = m.vertices.length;
        box(m, -20, -96, 54, 40, 192, 55, 0.91, 0.43, 0.75);
        turn(m, st, (a, b, c) => [
          x + (a + b * side) * 0.707,
          y + (b - a * side) * 0.707,
          c,
        ]);
      }
  }
  return m;
}
export function controls() {
  const m = new Mesh();
  for (const [i, n] of [-169, 142, -38].entries()) {
    const y = (i - 1) * 222;
    box(m, -364, y - 63, 42, 728, 126, 81, 0.29, 0.12, 0.68);
    box(m, -324, y - 12, 49, 648, 24, 9, 0.76);
    for (let j = -6; j <= 6; j++)
      box(m, j * 52 - 5, y - 45, 49, 10, 16, 9, 0.8);
    box(m, n - 48, y - 86, 115, 96, 172, 89, 0.8, 0.48, 0.97);
    for (const v of [-20, 0, 20])
      stroke(m, n - 28, y + v, n + 28, y + v, 117, 9, 0.08);
  }
  return m;
}
