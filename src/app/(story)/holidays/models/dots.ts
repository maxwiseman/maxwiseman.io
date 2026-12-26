import type { Part, puppet } from "../../lattice/kit";

// Letters five dots tall for a scoreboard. Most are three wide.
const font: Record<string, string> = {
  A: "### #.# ### #.# #.#",
  B: "##. #.# ##. #.# ##.",
  C: "### #.. #.. #.. ###",
  D: "###. #..# #..# #..# ###.",
  E: "### #.. ##. #.. ###",
  F: "### #.. ##. #.. #..",
  G: "#### #... #.## #..# ####",
  H: "#.# #.# ### #.# #.#",
  I: "# # # # #",
  J: "..# ..# ..# #.# ###",
  K: "#.# #.# ##. #.# #.#",
  L: "#.. #.. #.. #.. ###",
  M: "#...# ##.## #.#.# #...# #...#",
  N: "#..# ##.# #.## #..# #..#",
  O: "### #.# #.# #.# ###",
  P: "### #.# ### #.. #..",
  Q: "#### #..# #..# #.## ####",
  R: "### #.# ##. #.# #.#",
  S: "### #.. ### ..# ###",
  T: "### .#. .#. .#. .#.",
  U: "#.# #.# #.# #.# ###",
  V: "#.# #.# #.# #.# .#.",
  W: "#...# #...# #.#.# ##.## #...#",
  X: "#.# #.# .#. #.# #.#",
  Y: "#.# #.# .#. .#. .#.",
  Z: "### ..# .#. #.. ###",
  "0": "### #.# #.# #.# ###",
  "1": ".#. ##. .#. .#. ###",
  "2": "### ..# ### #.. ###",
  "3": "### ..# ### ..# ###",
  "4": "#.# #.# ### ..# ..#",
  "5": "### #.. ### ..# ###",
  "6": "### #.. ### #.# ###",
  "7": "### ..# ..# ..# ..#",
  "8": "### #.# ### #.# ###",
  "9": "### #.# ### ..# ###",
  "&": ".#.. #.#. .#.. #.## .##.",
  "-": "... ... ### ... ...",
  "'": "# # . . .",
  ":": ". # . # .",
  "!": "# # # . #",
  " ": ".. .. .. .. ..",
};
// Rows of dots for a line of text.
export function spell(text: string) {
  const letters = [...text.toUpperCase()].flatMap((c) =>
    font[c] ? [font[c].split(" ")] : [],
  );
  return [0, 1, 2, 3, 4].map((row) => letters.map((l) => l[row]).join("."));
}

export type Dots = Part & {
  // Centered, unless it starts from a column. That way it can scroll.
  say(text: string, from?: number): void;
};
// A sheet of dots that hides the ones that are off, so one part of a model can
// say anything.
export function dots(
  doll: ReturnType<typeof puppet>,
  columns: number,
  side: number,
): Dots {
  const lit = new Uint8Array(columns * 5);
  let said = "",
    rows = spell("");
  const sheet = doll.part(
    (m) => {
      for (let i = 0; i < lit.length; i++)
        m.grid(1, 1, (u, v) => [
          ((i % columns) - columns / 2 + u) * side,
          (Math.floor(i / columns) - 2.5 + v) * side,
          0,
          0.98,
        ]);
    },
    { light: 0, rim: 0 },
  );
  sheet.warp = (at, index) => {
    if (!lit[Math.floor(index / 4)]) at[0] = at[1] = at[3] = 0;
  };
  return Object.assign(sheet, {
    say(text: string, from?: number) {
      if (text !== said) rows = spell((said = text));
      const start = Math.round(from ?? (columns - rows[0]!.length) / 2);
      for (let i = 0; i < lit.length; i++)
        lit[i] =
          rows[Math.floor(i / columns)]![(i % columns) - start] === "#" ? 1 : 0;
    },
  });
}
export const wide = (text: string) => spell(text)[0]!.length;
