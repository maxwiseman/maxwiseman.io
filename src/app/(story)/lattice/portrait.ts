import { part } from "./channels";
import { Mesh, spline, clamp, type Vertex } from "./mesh";

const { sin, cos, abs, exp, hypot } = Math;
export const bell = (x: number, width: number) => exp(-((x / width) ** 2));
export const point = (x: number, y: number, z: number, ink: number): Vertex => [
  (x - 280) * 2.32,
  (y - 289) * 2.32,
  z * 2.32,
  ink,
];

// Sweep a shaped strand along an XYZ spine with varying half-width.
export function sweep(
  mesh: Mesh,
  keys: number[][],
  depth: number,
  shade: (u: number, c: number, s: number) => number,
  sides = 14,
) {
  const steps = (keys.length - 1) * 6;
  const spine = Array.from({ length: steps + 1 }, (_, i) =>
    spline(keys, i / steps),
  );
  mesh.lathe(
    steps,
    (u, c, s) => {
      const i = Math.round(u * steps);
      const [x, y, z, r] = spine[i]! as Vertex;
      const a = spine[Math.max(0, i - 1)]!,
        b = spine[Math.min(steps, i + 1)]!;
      const dx = b[0]! - a[0]!,
        dy = b[1]! - a[1]!,
        length = hypot(dx, dy) || 1;
      return point(
        x - (dy * r * c) / length,
        y + (dx * r * c) / length,
        z + depth * r * s,
        shade(u, c, s),
      );
    },
    sides,
  );
}

type Section = [y: number, x: number, rx: number, z: number, rz: number];
function loft(
  mesh: Mesh,
  keys: Section[],
  shade: (x: number, y: number, c: number, s: number) => number,
) {
  mesh.lathe(
    keys.length * 3,
    (u, c, s) => {
      const [y, x, rx, z, rz] = spline(keys, u) as Section;
      return point(x + rx * c, y, z + rz * s, shade(x + rx * c, y, c, s));
    },
    48,
  );
}

function shirt(mesh: Mesh) {
  loft(
    mesh,
    [
      [340, 311, 28, 0, 34],
      [348, 311, 61, 1, 65],
      [357, 309, 81, 2, 80],
      [369, 305, 128, 4, 92],
      [383, 293, 158, 7, 106],
      [400, 283, 174, 10, 116],
      [435, 279, 190, 10, 118],
      [496, 280, 211, 12, 120],
    ],
    (x, y, c, s) => {
      const fold = sin(
        0.07 * x + 0.042 * y + 0.93 * sin(0.036 * x + 0.042 * y),
      );
      const shoulder = bell(x - 169 + (y - 389) * 0.41, 7);
      const ink =
        0.6 +
        0.076 * fold +
        0.055 * cos(x * 0.12 - y * 0.06) +
        0.067 * c -
        0.2 * (1 - abs(s)) ** 2;
      return (
        (ink - 0.19 * shoulder - 0.21 * bell(y - 373 + c * 4, 8)) *
        clamp((487 - y - 9 * fold - 15 * c) / 68)
      );
    },
  );
  // Thin crew-neck binding lying flat on the shoulders.
  mesh.lathe(
    5,
    (u, c, s) =>
      point(
        310 + c * (65 + 18 * u),
        347 + 9 * u - 5 * c + 6 * s,
        6 + s * (72 + 14 * u),
        0.88 - 0.5 * bell(u - 0.56, 0.23),
      ),
    48,
  );
}

function head(mesh: Mesh) {
  loft(
    mesh,
    [
      [158, 302, 30, -3, 52],
      [207, 304, 78, -12, 70],
      [258, 291, 70, -10, 81],
      [291, 296, 66, -10, 69],
      [309, 288, 49, -12, 54],
      [317, 276, 29, -14, 28],
      [316, 262, 3, -17, 3],
    ],
    (x, y, c) =>
      0.32 + 0.22 * bell(y - 311, 4) + 0.13 * c + 0.16 * bell(x - 246, 9),
  );
  loft(
    mesh,
    [
      [259, 309, 66, 0, 56],
      [293, 310, 59, 1, 58],
      [322, 309, 57, 0, 57],
      [341, 309, 59, 0, 62],
      [356, 306, 62, 0, 64],
    ],
    (x, y, c) =>
      0.26 +
      0.25 * bell(y - 307 - c * 11, 17) +
      0.13 * c +
      0.037 * cos(0.078 * x + 0.033 * y),
  );

  // One continuous cap. Strands fall from the part, turning in at the nape.
  loft(
    mesh,
    [
      [91, 329, 3, 0, 3],
      [94, 332, 36, 0, 28],
      [106, 330, 66, 0, 60],
      [129, 329, 88, 0, 78],
      [163, 329, 102, 0, 88],
      [199, 329, 108, 0, 96],
      [235, 329, 105, 1, 93],
      [265, 330, 96, 0, 84],
      [287, 337, 73, 0, 78],
      [310, 335, 59, 0, 70],
      [325, 349, 43, 0, 55],
      [331, 373, 15, 0, 25],
      [332, 378, 2, 0, 1],
    ],
    (x, y, c, s) => {
      const strand = x + 4 * sin(y * 0.048) + c * (y - 201) ** 2 * 0.0027;
      return (
        0.79 +
        0.042 * s +
        0.06 * sin(0.4 * strand) +
        0.045 * cos(0.75 * strand) -
        0.18 * bell(y - 220 - 11 * c, 32) -
        0.1 * bell(y - 111 + 20 * c, 14) -
        0.13 * c ** 6
      );
    },
  );
  const strands = [
    [
      [318, 96, 6, 1],
      [286, 122, 56, 12],
      [264, 175, 74, 18],
      [258, 241, 68, 19],
      [267, 285, 53, 9],
      [282, 309, 36, 1],
    ],
    [
      [329, 99, 8, 1],
      [313, 120, 59, 17],
      [299, 183, 89, 22],
      [294, 243, 93, 20],
      [303, 286, 81, 20],
      [310, 319, 57, 1],
    ],
    [
      [339, 98, 12, 1],
      [344, 132, 78, 19],
      [332, 184, 93, 21],
      [333, 245, 95, 22],
      [348, 280, 81, 26],
      [343, 327, 41, 1],
    ],
    [
      [342, 94, 13, 1],
      [379, 129, 69, 15],
      [375, 188, 88, 23],
      [373, 240, 84, 22],
      [380, 279, 64, 21],
      [373, 331, 30, 1],
    ],
    [
      [355, 98, 9, 1],
      [399, 128, 49, 13],
      [409, 183, 59, 20],
      [404, 238, 52, 18],
      [389, 279, 45, 13],
      [390, 324, 14, 1],
    ],
  ];
  for (const strand of strands) {
    sweep(
      mesh,
      strand,
      0.57,
      (u, c, s) =>
        0.79 +
        0.07 * s +
        0.05 * sin(c * 11 + u * 4) -
        0.14 * bell(c + 0.44, 0.23) -
        0.18 * bell(u - 0.51 + 0.035 * c, 0.12) -
        0.1 * bell(u - 0.1, 0.07) -
        0.11 * c ** 6,
    );
  }
}

function headset(mesh: Mesh) {
  const start = mesh.vertices.length;
  // Head pad, exposed adjustment rail and steel yoke.
  sweep(
    mesh,
    [
      [223, 206, 59, 6],
      [226, 163, 46, 11],
      [239, 132, 18, 11],
      [268, 113, -26, 8],
      [298, 102, -54, 5],
    ],
    0.74,
    (u, c) => 0.88 - 0.43 * bell(c + 0.5, 0.16),
  );
  sweep(
    mesh,
    [
      [234, 188, 76, 6],
      [236, 153, 60, 7],
      [251, 123, 35, 6],
      [284, 106, 13, 4],
      [311, 96, -6, 1],
    ],
    0.7,
    (u, c) => 0.25 + 0.58 * bell(abs(c) - 0.8, 0.2),
  );
  // The oval ear seal sits behind a shallower, brushed metal shell.
  const rings: Vertex[] = [
    [63, 32, 45, 0.69],
    [78, 36, 57, 0.85],
    [91, 36, 60, 0.91],
    [96, 34, 57, 0.56],
    [98, 32, 56, 0.89],
    [103, 31, 55, 0.9],
    [106, 30, 54, 0.12],
    [111, 30, 53, 0.15],
    [116, 29, 52, 0.71],
    [122, 27, 50, 0.52],
    [127, 25, 46, 0.4],
    [130, 22, 41, 0.44],
    [132, 15, 32, 0.38],
    [133, 7, 16, 0.4],
    [134, 0, 0, 0.4],
  ];
  mesh.lathe(
    rings.length - 1,
    (u, c, s) => {
      const [z, w, h, k] = rings[Math.round(u * (rings.length - 1))]!;
      const x = 248 - (z - 85) * 0.61 + w * c - 3 * s;
      const y = 233 + h * s + 3 * c;
      return point(
        x,
        y,
        z + w * c * 0.45,
        k + (u > 0.56 ? 0.16 * s + 0.11 * c - 0.16 * bell(y - 216, 14) : 0),
      );
    },
    48,
  );
  sweep(
    mesh,
    [
      [222, 183, 122, 4],
      [232, 178, 119, 7],
      [247, 188, 125, 6],
      [252, 207, 131, 6],
      [249, 234, 134, 6],
      [244, 242, 135, 5],
    ],
    0.68,
    (u, c) => 0.89 - 0.56 * bell(c - 0.85, 0.14) - 0.43 * bell(u - 0.97, 0.04),
  );
  // Mic mount, foreshortened boom and headset lead disappearing over the shoulder.
  sweep(
    mesh,
    [
      [214, 265, 133, 3],
      [209, 271, 135, 9],
      [209, 280, 131, 10],
      [212, 286, 128, 3],
    ],
    1,
    (u, c) => 0.86 - 0.45 * bell(c + 0.72, 0.24),
  );
  sweep(
    mesh,
    [
      [208, 273, 136, 3],
      [201, 288, 128, 3.4],
      [182, 294, 99, 2.6],
      [169, 292, 61, 2.4],
    ],
    1,
    () => 0.93,
  );
  sweep(
    mesh,
    [
      [183, 292, 89, 1],
      [170, 293, 70, 6.7],
      [157, 294, 57, 5.6],
      [153, 294, 49, 1],
    ],
    1,
    () => 0.87,
  );
  mesh.rig(start, part.head);
  const lead = mesh.vertices.length;
  sweep(
    mesh,
    [
      [231, 285, 117, 4],
      [230, 304, 113, 3.5],
      [228, 319, 112, 2.25],
      [220, 344, 114, 2.25],
      [200, 375, 98, 2.25],
      [188, 388, 91, 2],
    ],
    1,
    () => 0.92,
  );
  mesh.rig(lead, part.lead);
}

export function portrait() {
  const mesh = new Mesh();
  shirt(mesh);
  const neck = mesh.vertices.length;
  head(mesh);
  mesh.rig(neck, part.head);
  headset(mesh);
  return mesh;
}
