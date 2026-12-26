import type { Mesh } from "../../lattice/mesh";
import { block, type V3 } from "../../lattice/kit";

export const message = [
  "###...##.##...#...#",
  ".#...#######..#...#",
  ".#...#######..#...#",
  ".#....#####...#...#",
  ".#.....###....#...#",
  "###.....#......###.",
];
// Write with solid blocks, like the monogram on the chip.
export function blocksOf(
  m: Mesh,
  rows: readonly string[],
  [x, y, z]: V3,
  side: number,
  depth: number,
  ink: number,
) {
  rows.forEach((row, j) =>
    [...row].forEach((bit, i) => {
      if (bit === ".") return;
      block(
        m,
        [
          x + (i + 0.5 - row.length / 2) * side,
          y + (j + 0.5 - rows.length / 2) * side,
          z,
        ],
        [side, side, depth],
        ink,
      );
    }),
  );
}
