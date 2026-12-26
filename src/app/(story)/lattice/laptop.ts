import { part } from "./channels";
import { Mesh } from "./mesh";
import { box, frame } from "./parts";

export const recline = 0.215;
// An evening skyline on the display. Each ridge is a strip of triangles.
export function wallpaper(m: Mesh) {
  const sky = m.vertices.length;
  box(m, -312, -425, 2, 624, 340, 0, 0.11);
  m.rig(sky, part.sky);
  const sun = m.vertices.length;
  box(m, 147, -374, 3, 70, 70, 0, 0.9);
  m.rig(sun, part.sun);
  function ridge(z: number, tops: [number, number, number][], base: number) {
    for (let i = 1; i < tops.length; i++) {
      const [x, y, k] = tops[i - 1]!,
        [end, height] = tops[i]!;
      m.grid(1, 1, (u, v) => [
        x + u * (end - x),
        (y + u * (height - y)) * (1 - v) - 85 * v,
        z,
        k * (1 - v) + base * v,
      ]);
    }
  }
  ridge(
    4,
    [
      [-312, -215, 0.29],
      [-245, -264, 0.58],
      [-164, -211, 0.29],
      [-41, -288, 0.54],
      [95, -189, 0.3],
      [230, -247, 0.6],
      [312, -197, 0.5],
    ],
    0.19,
  );
  ridge(
    5,
    [
      [-312, -138, 0.36],
      [-164, -266, 0.46],
      [-150, -254, 0.55],
      [-63, -350, 0.9],
      [31, -261, 0.84],
      [46, -267, 0.75],
      [190, -169, 0.74],
      [312, -144, 0.7],
    ],
    0.18,
  );
  ridge(
    6,
    [
      [-312, -134, 0.61],
      [-277, -170, 0.75],
      [-132, -138, 0.61],
      [-37, -159, 0.84],
      [43, -134, 0.85],
      [218, -199, 0.75],
      [312, -156, 0.7],
    ],
    0.16,
  );
  ridge(
    7,
    [
      [-312, -131, 0.74],
      [-121, -95, 0.58],
      [-81, -105, 0.44],
      [-20, -85, 0.9],
      [135, -123, 0.54],
      [312, -99, 0.6],
    ],
    0.21,
  );
}

export function laptop() {
  const m = new Mesh();
  box(m, -363, -469, 0, 726, 469, 31, 0.38, 0.27, 0.77);
  frame(m, -363, -469, 1, 726, 469, 12, 0.88);
  frame(m, -331, -441, 1, 662, 375, 20, 0.81);
  box(m, -8, -464, 2, 16, 16, 0, 0.97);
  box(m, -363, -469, -32, 726, 469, 0, 0.36);
  frame(m, -363, -469, -34, 726, 469, 12, 0.71);
  const logo = [
    "110001101100011",
    "111011101100011",
    "111111101101011",
    "110101101111111",
    "110001101110111",
    "110001101100011",
  ];
  logo.forEach((line, j) =>
    [...line].forEach((bit, i) => {
      if (bit === "1")
        box(m, -120 + i * 16, -276 + j * 16, -35, 16, 16, 0, 0.85);
    }),
  );
  m.rig(0, part.lid);
  const bg = m.vertices.length;
  wallpaper(m);
  for (let i = bg; i < m.vertices.length; i += 4)
    if (!m.joints[i + 3]) m.joints[i + 3] = part.lid;
  // Rotate the lid about its hinge, then attach the keyboard deck.
  const angle = recline;
  for (let i = 0; i < m.vertices.length; i += 4) {
    const y = m.vertices[i + 1]!,
      z = m.vertices[i + 2]!;
    m.vertices[i + 1] = 116 + y * Math.cos(angle) - z * Math.sin(angle);
    m.vertices[i + 2] = -197 + z * Math.cos(angle) + y * Math.sin(angle);
  }
  box(m, -367, 131, 322, 734, 47, 563, 0.62, 0.23, 0.5);
  for (const x of [-307, 231]) box(m, x, 100, -168, 76, 34, 60, 0.79, 0.45);
  box(m, -367, 143, 323, 734, 9, 0, 0.9);
  box(m, -58, 134, 324, 116, 12, 0, 0.19);
  for (const z of [-104, -10, 117]) {
    box(m, 367, 144, z, 3, 22, 65, 0.9, 0.9, 0.93);
  }
  for (let i = 0; i < 6; i++) {
    const z = -98 + 44 * i;
    const widths =
      i === 5
        ? [1, 1, 1, 1.25, 5.5, 1.25, 1, 1, 1, 1]
        : [1 + i * 0.2, ...Array<number>(12).fill(1), 2 - i * 0.2];
    let x = -322.5;
    widths.forEach((width, j) => {
      const key = m.vertices.length;
      box(m, x, 126, z, width * 43 - 15, 5, 22, 0.88, 0.85, 0.81);
      m.rig(key, part.key, i, j);
      x += width * 43;
    });
  }
  box(m, -118, 126, 295, 236, 6, 134, 0.83, 0.8);
  box(m, -106, 125, 283, 212, 1, 110, 0.4, 0.27);
  return m;
}
