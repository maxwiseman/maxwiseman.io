import type { Occasion } from "../holidays/calendar";
import { Mesh, tau, type Vertex } from "./mesh";
import { bell, point, portrait, sweep } from "./portrait";
import type { Scene } from "./scenes";

// Hats share the portrait’s drawing coordinates, with the crown of the head
// at the origin. Y still points down, so a hat grows toward negative Y.
type Fit = {
  x?: number;
  y?: number;
  z?: number;
  // Lean toward the viewer to show the top of a brim, then tip sideways.
  lean?: number;
  tip?: number;
};
function wear(mesh: Mesh, start: number, fit: Fit) {
  const { x = 329, y = 118, z = 0, lean = 0, tip = 0 } = fit;
  const cl = Math.cos(lean),
    sl = Math.sin(lean),
    ct = Math.cos(tip),
    st = Math.sin(tip);
  for (let i = start; i < mesh.vertices.length; i += 4) {
    const [a, b, c, ink] = mesh.vertices.slice(i, i + 4) as Vertex;
    const v = b * cl + c * sl,
      w = c * cl - b * sl;
    const placed = point(x + a * ct - v * st, y + v * ct + a * st, z + w, ink);
    for (let j = 0; j < 4; j++) mesh.vertices[i + j] = placed[j]!;
  }
}

type Ring = [y: number, r: number, ink: number];
// Revolve hard-edged bands around the vertical axis. Heads are narrower
// from front to back than they are across this three-quarter view.
function turned(
  mesh: Mesh,
  rings: Ring[],
  shade: (c: number, s: number, i: number) => number = (c) => 0.1 * c,
  depth = 0.86,
) {
  mesh.lathe(
    rings.length - 1,
    (u, c, s) => {
      const i = Math.round(u * (rings.length - 1));
      const [y, r, ink] = rings[i]!;
      return [r * c, y, r * s * depth, ink + shade(c, s, i)];
    },
    60,
  );
}
function ball(
  mesh: Mesh,
  [x, y, z]: [number, number, number],
  [rx, ry, rz]: [number, number, number],
  shade: (c: number, s: number, h: number) => number,
) {
  mesh.lathe(
    14,
    (u, c, s) => {
      const a = Math.PI * (u - 0.5),
        t = Math.cos(a),
        h = Math.sin(a);
      return [
        x + rx * c * t,
        y + ry * h,
        z + rz * s * t,
        shade(c * t, s * t, h),
      ];
    },
    28,
  );
}
// Little blocks on a grid, like the monogram on the chip.
function blocks(
  mesh: Mesh,
  rows: readonly string[],
  [x, y, z]: [number, number, number],
  side: number,
  depth: number,
  ink: number,
) {
  rows.forEach((row, j) =>
    [...row].forEach((bit, i) => {
      if (bit !== "#") return;
      const left = x + (i - row.length / 2) * side,
        top = y + (j - rows.length / 2) * side;
      for (const back of [0, depth])
        mesh.grid(1, 1, (u, v) => [
          left + u * side,
          top + v * side,
          z - back,
          ink,
        ]);
      for (const a of [0, 1]) {
        mesh.grid(1, 1, (u, v) => [
          left + u * side,
          top + a * side,
          z - v * depth,
          ink - 0.3,
        ]);
        mesh.grid(1, 1, (u, v) => [
          left + a * side,
          top + v * side,
          z - u * depth,
          ink - 0.2,
        ]);
      }
    }),
  );
}
const fur = (c: number, h: number) =>
  0.21 +
  0.055 * Math.sin(c * 23 + h * 9) +
  0.34 * c ** 8 +
  0.12 * Math.max(0, h);

function santa(mesh: Mesh) {
  sweep(
    mesh,
    [
      [327, 142, 0, 109],
      [331, 104, 0, 98],
      [345, 62, 2, 76],
      [373, 30, 4, 53],
      [411, 22, 8, 35],
      [444, 42, 12, 23],
      [457, 77, 14, 13],
    ],
    0.84,
    (u, c, s) =>
      0.66 +
      0.13 * c +
      0.07 * s -
      0.3 * bell(c + 0.4 - 0.5 * u, 0.11) * u -
      0.24 * bell(c - 0.3 + 0.7 * u, 0.09) * (1 - u) * u * 3,
    30,
  );
  const start = mesh.vertices.length;
  // The trim is a soft tube around the forehead.
  mesh.grid(64, 12, (u, v) => {
    const a = tau * u,
      b = tau * v;
    const r = 106 + 17 * Math.cos(b);
    return [
      r * Math.cos(a),
      20 * Math.sin(b),
      r * 1.02 * Math.sin(a),
      fur(Math.cos(a), Math.sin(b)) + 0.05 * Math.sin(a * 17),
    ];
  });
  wear(mesh, start, { x: 327, y: 143, lean: 0.17, tip: 0.05 });
  const pom = mesh.vertices.length;
  ball(mesh, [0, 0, 0], [24, 24, 24], (c, s, h) => fur(c, h) + 0.04 * s);
  wear(mesh, pom, { x: 459, y: 101, z: 14 });
}

function witch(mesh: Mesh) {
  sweep(
    mesh,
    [
      [329, 134, 0, 96],
      [326, 84, 2, 74],
      [321, 36, 4, 50],
      [330, -14, 4, 29],
      [362, -48, 4, 15],
      [404, -52, 4, 2],
    ],
    0.84,
    (u, c, s) =>
      u < 0.13
        ? 0.86
        : u < 0.27
          ? 0.17 + 0.2 * c ** 6
          : 0.83 +
            0.09 * s -
            0.38 * bell(c + 0.35 - 0.3 * u, 0.12) -
            0.25 * bell(u - 0.57 - 0.08 * c, 0.035),
    30,
  );
  const start = mesh.vertices.length;
  turned(
    mesh,
    [
      [0, 80, 0.9],
      [2, 150, 0.8],
      [9, 186, 0.72],
      [11, 194, 0.94],
      [15, 194, 0.94],
      [13, 150, 0.6],
      [10, 80, 0.6],
    ],
    (c, s) => 0.08 * s + 0.05 * Math.sin(9 * c),
  );
  wear(mesh, start, { y: 126, lean: 0.2, tip: 0.05 });
  const buckle = mesh.vertices.length;
  blocks(mesh, ["#####", "#...#", "#...#", "#####"], [-12, 0, 84], 9, 5, 0.96);
  wear(mesh, buckle, { y: 100, lean: 0.1 });
}

function party(mesh: Mesh) {
  const start = mesh.vertices.length;
  // Stripes wind up the cone, one row of squares at a time.
  mesh.lathe(
    40,
    (u, c, s) => {
      const r = 71 * (1 - u) + 3 * u;
      const stripe = Math.sin(Math.atan2(s, c) + u * 21);
      const ink = u < 0.05 ? 0.92 : stripe > 0.05 ? 0.83 : 0.21;
      return [r * c, -172 * u, r * s * 0.9, ink + 0.09 * c];
    },
    60,
  );
  for (let i = 0; i < 9; i++) {
    const a = (tau * i) / 9;
    ball(
      mesh,
      [15 * Math.cos(a), -178 - 10 * (i % 3), 15 * Math.sin(a)],
      [11, 11, 11],
      () => (i % 2 ? 0.55 : 0.9),
    );
  }
  wear(mesh, start, { x: 339, y: 110, lean: -0.12, tip: 0.13 });
}

const heart = [
  ".##.##.",
  "#######",
  "#######",
  ".#####.",
  "..###..",
  "...#...",
];
function boppers(mesh: Mesh) {
  // The band runs behind the headset, over the crown of the head.
  sweep(
    mesh,
    [
      [232, 170, 22, 5],
      [252, 116, 30, 7],
      [300, 84, 32, 8],
      [362, 85, 32, 8],
      [410, 118, 30, 7],
      [428, 172, 22, 5],
    ],
    0.9,
    (u, c) => 0.24 + 0.55 * c ** 4,
  );
  for (const [x, y, tx, ty, tilt] of [
    [292, 88, 262, 6, -0.2],
    [371, 87, 408, 9, 0.23],
  ] as const) {
    // A spring, seen as beads along a leaning line.
    for (let i = 0; i < 6; i++) {
      const start = mesh.vertices.length;
      ball(mesh, [0, 0, 0], [8.5, 4.2, 8.5], (c) => 0.72 + 0.2 * c);
      const t = i / 6;
      wear(mesh, start, {
        x: x + (tx - x) * t,
        y: y + (ty - y) * t,
        z: 32,
        tip: tilt,
      });
    }
    const start = mesh.vertices.length;
    blocks(mesh, heart, [0, 0, 0], 13, 26, 0.93);
    wear(mesh, start, { x: tx, y: ty - 32, z: 46, tip: tilt });
  }
}

const clover = [
  "...###...",
  "...###...",
  "..#####..",
  ".##.#.##.",
  "####.####",
  "####.####",
  ".##.#.##.",
  "....#....",
  "...##....",
];
function leprechaun(mesh: Mesh) {
  const start = mesh.vertices.length;
  turned(
    mesh,
    [
      [0, 93, 0.9],
      [-9, 93, 0.95],
      [-10, 95, 0.95],
      [-45, 95, 0.95],
      [-46, 93, 0.3],
      [-52, 93, 0.3],
      [-53, 92, 0.42],
      [-100, 95, 0.36],
      [-146, 104, 0.42],
      [-151, 101, 0.88],
      [-151, 90, 0.44],
      [-149, 0, 0.36],
    ],
    (c, s, i) =>
      0.09 * c - (i > 5 && i < 9 ? 0.2 * bell(c + 0.42, 0.13) : 0) + 0.02 * s,
  );
  turned(
    mesh,
    [
      [2, 86, 0.54],
      [2, 128, 0.52],
      [-3, 149, 0.62],
      [-6, 156, 0.93],
      [0, 156, 0.93],
      [8, 130, 0.7],
      [8, 86, 0.7],
    ],
    (c) => 0.05 * c,
  );
  blocks(
    mesh,
    ["######", "##..##", "##..##", "######"],
    [-10, -28, 93],
    10,
    7,
    0.1,
  );
  wear(mesh, start, { y: 126, lean: 0.2, tip: 0.07 });
  const sprig = mesh.vertices.length;
  blocks(mesh, clover, [0, 0, 0], 9, 8, 0.96);
  wear(mesh, sprig, { x: 352, y: 30, z: 118, lean: 0.2, tip: 0.18 });
}

function bunny(mesh: Mesh) {
  sweep(
    mesh,
    [
      [230, 172, 22, 5],
      [250, 118, 30, 8],
      [300, 85, 32, 9],
      [362, 86, 32, 9],
      [411, 118, 30, 8],
      [429, 172, 22, 5],
    ],
    0.9,
    (u, c) => 0.24 + 0.55 * c ** 4,
  );
  const ear = (u: number, c: number, s: number) =>
    s > 0 && Math.abs(c) < 0.6 && u > 0.1 && u < 0.86
      ? 0.12
      : 0.55 + 0.32 * Math.abs(c) - 0.1 * u;
  sweep(
    mesh,
    [
      [296, 98, 26, 13],
      [283, 56, 30, 25],
      [271, 4, 30, 31],
      [264, -48, 24, 26],
      [261, -84, 16, 3],
    ],
    0.42,
    ear,
    28,
  );
  // One ear always flops.
  sweep(
    mesh,
    [
      [366, 98, 28, 13],
      [380, 52, 34, 24],
      [401, 4, 40, 28],
      [436, -16, 52, 27],
      [467, 12, 66, 27],
      [474, 54, 70, 3],
    ],
    0.42,
    ear,
    28,
  );
}

function uncleSam(mesh: Mesh) {
  const start = mesh.vertices.length;
  turned(
    mesh,
    [
      [0, 92, 0.94],
      [-52, 93, 0.94],
      [-54, 92, 0.5],
      [-55, 92, 0.5],
      [-110, 94, 0.5],
      [-184, 104, 0.5],
      [-188, 102, 0.9],
      [-189, 92, 0.33],
      [-187, 0, 0.3],
    ],
    (c, s, i) => {
      if (i < 2) return 0.04 * c;
      if (i > 5) return 0;
      // Eight pairs of stripes run up the crown.
      const stripe = Math.sin(Math.atan2(s, c) * 8);
      return (stripe > 0 ? 0.36 : -0.35) + 0.07 * c;
    },
  );
  turned(
    mesh,
    [
      [2, 86, 0.34],
      [2, 122, 0.32],
      [-8, 144, 0.44],
      [-13, 151, 0.92],
      [-6, 152, 0.92],
      [8, 126, 0.7],
      [8, 86, 0.7],
    ],
    (c) => 0.05 * c,
  );
  // Stars around the band, large enough to survive the lattice.
  for (let i = 0; i < 8; i++) {
    const a = (tau * (i + 0.4)) / 8;
    const star = mesh.vertices.length;
    blocks(mesh, [".#.", "###", ".#."], [0, 0, 0], 11, 4, 0.05);
    for (let j = star; j < mesh.vertices.length; j += 4) {
      const [x, y, z] = mesh.vertices.slice(j, j + 3) as [
        number,
        number,
        number,
      ];
      const r = 97 + z;
      mesh.vertices[j] = r * Math.cos(a) - x * Math.sin(a);
      mesh.vertices[j + 1] = y - 27;
      mesh.vertices[j + 2] = (r * Math.sin(a) + x * Math.cos(a)) * 0.86;
    }
  }
  wear(mesh, start, { y: 124, lean: 0.2, tip: 0.05 });
}

function turkey(mesh: Mesh) {
  // Basted on top, browner underneath, with one highlight on the breast.
  const roast = (c: number, s: number, h: number) =>
    0.5 +
    0.26 * h +
    0.24 * Math.hypot(c, h) ** 5 +
    0.05 * Math.sin(c * 21) * Math.sin(h * 15 + s * 9);
  const body = mesh.vertices.length;
  ball(
    mesh,
    [0, 0, 0],
    [138, 96, 112],
    (c, s, h) =>
      roast(c, s, h) - 0.3 * bell(Math.hypot(c + 0.1, h + 0.5), 0.25),
  );
  wear(mesh, body, { x: 329, y: 74, tip: 0.04 });
  for (const side of [-1, 1]) {
    const x = (dx: number) => 329 + side * dx;
    const wing = mesh.vertices.length;
    ball(mesh, [0, 0, 0], [30, 50, 34], (c, s, h) => roast(c, s, h) + 0.2);
    wear(mesh, wing, { x: x(120), y: 112, z: 50, tip: side * 0.75 });
    // Drumsticks splay outward and end in a bare bone with two knuckles.
    sweep(
      mesh,
      [
        [x(52), 88, 96, 30],
        [x(84), 66, 108, 53],
        [x(122), 40, 104, 50],
        [x(155), 17, 92, 24],
        [x(170), 6, 86, 13],
      ],
      0.9,
      (u, c, s) => 0.86 - 0.16 * s + 0.1 * Math.abs(c) - 0.18 * u,
      26,
    );
    sweep(
      mesh,
      [
        [x(160), 13, 86, 11],
        [x(203), -17, 80, 11],
      ],
      1,
      (u, c) => 0.24 + 0.66 * c ** 4,
      16,
    );
    for (const [dx, y] of [
      [200, -31],
      [217, -9],
    ] as const) {
      const knuckle = mesh.vertices.length;
      ball(
        mesh,
        [0, 0, 0],
        [18, 18, 18],
        (c, s, h) => 0.22 + 0.7 * Math.min(1, Math.hypot(c, h)) ** 6,
      );
      wear(mesh, knuckle, { x: x(dx), y, z: 80 });
    }
  }
}

// Cut from one strip of paper and taped at the back.
function crown(mesh: Mesh) {
  const start = mesh.vertices.length;
  const points = 9;
  const height = (a: number) => {
    const t = ((a / tau) * points + 0.25) % 1;
    return 62 + 74 * (1 - Math.abs(t * 2 - 1));
  };
  for (const inside of [false, true])
    mesh.grid(points * 16, 14, (u, v) => {
      const a = tau * u;
      // Paper flares a little toward the points.
      const y = 14 - v * height(a),
        r = (inside ? 102 : 105) + 12 * v;
      const band = y > -2 || (y < -22 && y > -31);
      const edge = v > 0.93;
      return [
        r * Math.cos(a),
        y,
        r * Math.sin(a) * 0.9,
        inside ? 0.5 : band || edge ? 0.94 : 0.2 + 0.12 * Math.cos(a),
      ];
    });
  // A jewel under every point. They’re squares, naturally.
  for (let i = 0; i < points; i++) {
    const a = (tau * (i + 0.25)) / points;
    const at = mesh.vertices.length;
    blocks(mesh, [".#.", "###", ".#."], [0, 0, 0], 10, 3, 0.95);
    for (let j = at; j < mesh.vertices.length; j += 4) {
      const [x, y, z] = mesh.vertices.slice(j, j + 3) as [
        number,
        number,
        number,
      ];
      const r = 114 + z;
      mesh.vertices[j] = r * Math.cos(a) - x * Math.sin(a);
      mesh.vertices[j + 1] = y - 60;
      mesh.vertices[j + 2] = (r * Math.sin(a) + x * Math.cos(a)) * 0.9;
    }
  }
  wear(mesh, start, { x: 327, y: 128, lean: 0.17, tip: 0.07 });
}

// Davy Crockett’s, by way of the Tennessee sideline.
function coonskin(mesh: Mesh) {
  sweep(
    mesh,
    [
      [431, 128, -20, 20],
      [462, 156, -10, 33],
      [482, 214, 0, 36],
      [490, 282, 4, 31],
      [488, 336, 6, 12],
    ],
    0.84,
    (u, c, s) => (Math.sin(u * 27) > 0 ? 0.9 : 0.26) + 0.08 * c + 0.04 * s,
    40,
  );
  const start = mesh.vertices.length;
  turned(
    mesh,
    [
      [12, 98, 0.92],
      [8, 112, 0.92],
      [-8, 116, 0.92],
      [-14, 116, 0.92],
      [-15, 114, 0.4],
      [-34, 114, 0.34],
      [-52, 110, 0.42],
      [-70, 101, 0.34],
      [-86, 86, 0.42],
      [-99, 64, 0.34],
      [-107, 34, 0.42],
      [-109, 0, 0.36],
    ],
    // Fur, brushed back.
    (c, s, i) =>
      i < 4 ? 0 : 0.17 * Math.sin(c * 19 + s * 11 + i * 2.1) + 0.1 * c,
  );
  wear(mesh, start, { x: 327, y: 138, lean: 0.17, tip: 0.05 });
}

const wardrobe: Record<
  Occasion,
  { add: (mesh: Mesh) => void; label: string; scale: number }
> = {
  valentines: {
    add: boppers,
    label: "a headband with two hearts on springs",
    scale: 0.72,
  },
  "st-patricks": { add: leprechaun, label: "a buckled green hat", scale: 0.76 },
  easter: { add: bunny, label: "rabbit ears", scale: 0.7 },
  independence: {
    add: uncleSam,
    label: "a striped top hat with stars",
    scale: 0.71,
  },
  halloween: { add: witch, label: "a witch’s hat", scale: 0.73 },
  thanksgiving: {
    add: turkey,
    label: "a roast turkey for a hat",
    scale: 0.72,
  },
  christmas: { add: santa, label: "a Santa hat", scale: 0.79 },
  birthday: { add: crown, label: "a paper crown", scale: 0.78 },
  "new-year": { add: party, label: "a striped party hat", scale: 0.69 },
  gameday: { add: coonskin, label: "a coonskin cap", scale: 0.8 },
};

export const outfitLabel = (id: Occasion) => wardrobe[id].label;

// Step back from the portrait to leave room for the hat. The shoulders stay
// where they were, so the squares only have to climb.
const fitted = new Map<Occasion, Scene>();
export function dressed(id: Occasion): Scene {
  const ready = fitted.get(id);
  if (ready) return ready;
  const { add, scale } = wardrobe[id];
  const scene: Scene = {
    build() {
      const mesh = portrait();
      add(mesh);
      return mesh;
    },
    maxRotation: 6,
    yaw: 0,
    pitch: 0,
    x: 500,
    y: 962 - 459 * scale,
    scale,
  };
  fitted.set(id, scene);
  return scene;
}
