import type { Part, puppet } from "../kit";

const glyphs = [
  "111101101101111",
  "010110010010111",
  "111001111100111",
  "111001111001111",
  "101101111001001",
  "111100111001111",
  "111100111101111",
  "111001001001001",
  "111101111101111",
  "111101111001111",
];
export type Digit = Part & { value: number };

// A numeral three squares wide and five tall. It hides the squares it isn’t
// using, so one part can show any number.
export function digit(
  doll: ReturnType<typeof puppet>,
  wide: number,
  tall: number,
): Digit {
  const made = doll.part(
    (m) => {
      for (let i = 0; i < 15; i++)
        m.grid(1, 1, (u, v) => [
          ((i % 3) - 1.5 + u) * wide,
          (Math.floor(i / 3) - 2.5 + v) * tall,
          0,
          0.96,
        ]);
    },
    { light: 0, rim: 0 },
  ) as Digit;
  made.value = 0;
  made.warp = (at, index) => {
    if (glyphs[made.value]?.[Math.floor(index / 4)] !== "1")
      at[0] = at[1] = at[3] = 0;
  };
  return made;
}
