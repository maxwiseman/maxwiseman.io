import { Mesh } from "../../lattice/mesh";
import { box, frame, stroke } from "../../lattice/parts";
import { ring, turn } from "./solids";

export function calendar() {
  const m = new Mesh();
  // The two boards of a free-standing calendar rest on a folded base.
  box(m, -380, 304, 211, 760, 20, 422, 0.86, 0.33, 0.62);
  for (const side of [-1, 1]) {
    const begin = m.vertices.length;
    box(m, -380, -307, 9, 760, 650, 18, 0.37, 0.38, 0.76);
    if (side === 1) frame(m, -380, -307, 10, 760, 650, 16, 0.84);
    turn(m, begin, (x, y, z) => [x, y * 0.95, z + side * (y + 307) * 0.305]);
  }
  const sheets = m.vertices.length;
  box(m, -366, -307, 38, 732, 626, 26, 0.16, 0.54, 0.68);
  frame(m, -366, -307, 39, 732, 626, 10, 0.82);
  box(m, -354, -296, 40, 708, 124, 0, 0.57);
  box(m, -354, -179, 41, 708, 11, 0, 0.84);
  for (let i = 0; i < 7; i++) {
    const x = -316 + i * 96;
    box(m, x, -137, 42, 61, 18, 0, 0.83);
    for (let j = 0; j < 5; j++) {
      const y = -85 + j * 76;
      const day = j * 7 + i;
      if (day < 2 || day > 32) continue;
      if (day === 18) {
        box(m, x - 11, y - 10, 43, 81, 75, 3, 0.93);
        stroke(m, x + 3, y + 24, x + 25, y + 46, 48, 14, 0.04);
        stroke(m, x + 17, y + 46, x + 58, y + 5, 48, 14, 0.04);
      } else box(m, x, y, 43, 60, 48, 3, i === 0 || i === 6 ? 0.28 : 0.51);
    }
  }
  turn(m, sheets, (x, y, z) => [x, 0.95 * y, z + (y + 307) * 0.305]);
  for (let j = 0; j < 9; j++) {
    const x = -296 + j * 74;
    const loop = m.vertices.length;
    ring(m, 0, 0, 0, 70, 12, 0.87);
    turn(m, loop, (u, v, w) => [x + w, -274 + v, 18 + u]);
    box(m, x - 22, -285, 57, 44, 46, 4, 0.9);
  }
  return m;
}
