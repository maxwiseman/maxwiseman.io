import { part } from "./channels";
import { wallpaper } from "./laptop";
import { Mesh } from "./mesh";
import { box, frame, stroke } from "./parts";

// Extrude a silhouette defined by straight segments on the face of a window.
function glyph(m: Mesh, outline: number[][], z: number, thickness: number) {
  const n = outline.length;
  for (let i = 0; i < n; i++) {
    const [ax, ay] = outline[i]! as [number, number];
    const [bx, by] = outline[(i + 1) % n]! as [number, number];
    m.grid(1, 1, (u, v) => [
      ax + u * (bx - ax),
      ay + u * (by - ay),
      z - v * thickness,
      by > ay ? 0.48 : 0.63,
    ]);
  }
  // Walk pairs of scanline intersections to fill concave outlines.
  const levels = [...new Set(outline.map((p) => p[1]!))].sort((a, b) => a - b);
  for (let i = 1; i < levels.length; i++) {
    const y = levels[i - 1]!,
      h = levels[i]! - y;
    const sides = outline
      .flatMap(([x1, y1], j) => {
        const [x2, y2] = outline[(j + 1) % n]! as [number, number];
        if (y1! > y === y2 > y) return [];
        const slope = (x2 - x1!) / (y2 - y1!);
        const start = x1! + slope * (y - y1!);
        return [{ start, end: start + slope * h }];
      })
      .sort((a, b) => a.start + a.end - b.start - b.end);
    for (let j = 0; j < sides.length; j += 2) {
      const a = sides[j]!,
        b = sides[j + 1]!;
      for (const depth of [0, thickness]) {
        m.grid(1, 1, (u, v) => [
          (1 - v) * (a.start + (b.start - a.start) * u) +
            v * (a.end + (b.end - a.end) * u),
          y + v * h,
          z - depth,
          depth ? 0.62 : 0.9,
        ]);
      }
    }
  }
}

export function browser() {
  const m = new Mesh();
  box(m, -425, -328, -45, 850, 656, 58, 0.17, 0.44, 0.62);
  frame(m, -425, -328, -44, 850, 656, 21, 0.86);
  box(m, -405, -309, -43, 810, 88, 0, 0.36);
  box(m, -407, -227, -41, 814, 18, 0, 0.79);
  for (let i = 0; i < 3; i++) box(m, -372 + 53 * i, -280, -40, 32, 32, 0, 0.87);
  box(m, -152, -287, -40, 511, 45, 0, 0.07);
  // The reverse of the HTML window is a pixel platform game.
  box(m, -425, -328, -104, 850, 656, 0, 0.38);
  frame(m, -425, -328, -105, 850, 656, 21, 0.87);
  const sky = m.vertices.length;
  wallpaper(m);
  for (let i = sky; i < m.vertices.length; i += 4) {
    m.vertices[i] = -m.vertices[i]! * 1.27;
    m.vertices[i + 1] = m.vertices[i + 1]! * 1.7 + 418;
    m.vertices[i + 2] = -108 - m.vertices[i + 2]!;
  }
  [-188, 86, 342].forEach((x, i) => {
    const platform = m.vertices.length;
    box(m, x - 154, 116, -129, 190, 38, 0, 0.9);
    m.rig(platform, part.platform, i);
  });
  const player = m.vertices.length;
  box(m, -55, 19, -133, 93, 94, 0, 0.88);
  for (const x of [-39, 3]) box(m, x, 43, -136, 16, 26, 0, 0.03);
  m.rig(player, part.player);
  const tag = m.vertices.length;
  const bracket = [
    [-154, -90],
    [-296, 34],
    [-296, 87],
    [-154, 211],
    [-106, 155],
    [-220, 59],
    [-106, -37],
  ];
  glyph(m, bracket, 72, 58);
  glyph(
    m,
    bracket.map(([x, y]) => [-x!, y!]),
    72,
    58,
  );
  glyph(
    m,
    [
      [22, -120],
      [93, -120],
      [-21, 236],
      [-92, 236],
    ],
    72,
    58,
  );
  m.rig(tag, part.tag);
  const cursor = m.vertices.length;
  glyph(
    m,
    [
      [306, 137],
      [306, 362],
      [362, 316],
      [411, 411],
      [469, 382],
      [418, 290],
      [492, 286],
    ],
    180,
    45,
  );
  m.rig(cursor, part.cursor);
  return m;
}

export function flashcards() {
  const m = new Mesh();
  for (const i of [-1, 0, 1]) {
    const card = m.vertices.length;
    const x = -309 - 80 * i,
      y = -264 + i * 98,
      z = i * 203;
    box(m, x, y, z, 635, 525, 31, 0.18, 0.48, 0.7);
    frame(m, x, y, z + 1, 635, 525, 18, 0.85);
    box(m, x + 14, y + 17, z + 2, 605, 63, 1, 0.39);
    box(m, x + 13, y + 76, z + 3, 610, 11, 1, 0.82);
    for (let j = 0; j < 3; j++)
      box(m, x + 38 + j * 36, y + 34, z + 3, 21, 21, 1, 0.92);
    if (i !== 1) {
      frame(m, x, y, z - 32, 635, 525, 18, 0.85);
      // A study progress chart printed on the back of the stack.
      frame(m, x + 49, y + 48, z - 33, 537, 429, 10, 0.48);
      for (const [j, h] of [294, 255, 296, 172, 222, 165, 96].entries()) {
        box(m, x + 90 + j * 68, y + 414 - h, z - 34, 40, h, 1, 0.82);
      }
      box(m, x + 83, y + 412, z - 34, 469, 15, 1, 0.81);
      for (let j = 0; j < 4; j++) {
        const top = y + 123 + j * 94;
        box(m, x + 68, top, z + 4, 394 - j * 53, 20, 3, 0.72);
        box(m, x + 68, top + 40, z + 4, 307 - j * 37, 13, 3, 0.47);
        frame(m, x + 512, top, z + 6, 57, 57, 12, 0.78);
      }
      m.rig(card, part.card, x + 317, y + 262, z - 16);
    } else {
      box(m, x, y, z - 32, 635, 525, 0, 0.22);
      frame(m, x, y, z - 33, 635, 525, 19, 0.87);
      stroke(m, x + 161, y + 263, x + 277, y + 151, z - 35, 65, 0.92);
      stroke(m, x + 232, y + 151, x + 483, y + 392, z - 35, 65, 0.92);
      for (let j = -2; j <= 2; j++)
        box(
          m,
          x + 303 + j * 56,
          y + 463,
          z + 2,
          24,
          15,
          1,
          j === 0 ? 0.91 : 0.4,
        );
      m.rig(card, part.card, x + 317, y + 262, z - 16);
      const q = m.vertices.length;
      const question = [
        "011110",
        "110011",
        "000011",
        "000110",
        "001100",
        "000000",
        "001100",
      ];
      question.forEach((row, j) =>
        [...row].forEach((bit, k) => {
          if (bit === "1")
            box(
              m,
              x + 202 + k * 40,
              y + 137 + j * 39,
              z + 32,
              40,
              39,
              32,
              0.89,
              0.51,
              0.55,
            );
        }),
      );
      m.rig(q, part.question, x + 317, y + 262, z - 16);
    }
  }
  return m;
}
