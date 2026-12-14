import { part } from "./channels";
import { Mesh, tau } from "./mesh";
import { box, frame } from "./parts";

function fan(m: Mesh, x: number, y: number, z: number, r: number) {
  const rim = m.vertices.length;
  const edges = [
    [0, 0.7],
    [0.15, 0.78],
    [0.2, 0.32],
    [0.24, 0.88],
    [0.26, 0.2],
    [0.81, 0.21],
    [0.84, 0.9],
    [0.92, 0.88],
    [0.94, 0.13],
    [1, 0.83],
  ];
  m.lathe(
    edges.length - 1,
    (u, c, s) => {
      const [radius, k] = edges[Math.round(u * (edges.length - 1))]! as [
        number,
        number,
      ];
      return [x + r * radius * c, y + r * radius * s, z, k];
    },
    52,
  );
  if (x === 0) m.rig(rim, part.panel, 0, 0, 415);
  else m.rig(rim, part.panel, -479, -40, 0);
  const blades = m.vertices.length;
  for (let i = 0; i < 7; i++) {
    m.grid(8, 4, (u, v) => {
      const angle = (tau / 7) * (i + u * 0.64 + v * (0.87 - 0.33 * u));
      return [
        x + r * (0.25 + u * 0.58) * Math.cos(angle),
        y + r * (0.25 + u * 0.58) * Math.sin(angle),
        z + 1 + v * 7,
        0.68 + 0.22 * v - 0.12 * u,
      ];
    });
  }
  if (x === 0) m.rig(blades, part.intake, x, y, z);
  else m.rig(blades, part.cooler, -z, y, x);
}

export function tower() {
  const m = new Mesh();
  let startPart = 0;
  const move = (x: number, y: number, z: number) => {
    m.rig(startPart, part.panel, x, y, z);
    startPart = m.vertices.length;
  };
  // Rails, base, top cover and feet.
  box(m, -210, 344, 330, 420, 32, 660, 0.83, 0.34, 0.86);

  for (const z of [292, -226])
    for (const x of [-182, 103]) box(m, x, 376, z, 79, 31, 71, 0.88);
  move(0, 302, 0);
  box(m, -210, -376, 330, 420, 32, 660, 0.83, 0.34, 0.86);
  for (let i = 0; i < 6; i++)
    box(m, -122, -378, 4 + i * 34, 244, 3, 15, 0.8, 0.71);
  move(0, -302, 0);
  box(m, -210, -345, -294, 420, 690, 34, 0.88, 0.55, 0.79);
  // Rear I/O, exhaust grille, expansion slots and power inlet.
  box(m, -210, -345, -329, 420, 690, 4, 0.35);
  frame(m, -210, -345, -334, 420, 690, 15, 0.8);
  box(m, 72, -304, -335, 94, 311, 4, 0.74);
  for (let i = 0; i < 5; i++) {
    box(m, 89, -285 + i * 58, -340, 59, 28, 2, 0.23);
    box(m, 95, -280 + i * 58, -343, 47, 8, 0, 0.88);
  }
  m.lathe(1, (u, c, s) => [
    -66 + (99 + u * 13) * c,
    -177 + (99 + u * 13) * s,
    -337,
    0.86,
  ]);
  for (let i = -4; i <= 4; i++) {
    const dx = Math.sqrt(95 ** 2 - (i * 20) ** 2);
    box(m, -66 - dx, -182 + i * 20, -338, dx * 2, 10, 1, 0.85);
  }
  for (let i = 0; i < 3; i++) box(m, -167, 43 + i * 39, -336, 259, 22, 1, 0.78);
  frame(m, -177, 187, -335, 351, 123, 12, 0.71);
  box(m, 57, 217, -337, 87, 58, 2, 0.87);
  for (let i = 0; i < 6; i++) box(m, -150 + i * 30, 215, -337, 14, 61, 1, 0.74);
  move(0, 0, -322);
  // The far case cover comes away as one piece during disassembly.
  const cover = m.vertices.length;
  box(m, -297, -346, 209, 596, 691, 19, 0.29, 0.49, 0.72);
  frame(m, -297, -346, 210, 596, 691, 14, 0.77);
  for (const x of [-253, 225])
    for (const y of [-300, 280]) box(m, x, y, 212, 23, 23, 1, 0.85);
  for (let j = 0; j < 7; j++)
    for (let i = 0; i < 12; i++) {
      box(m, -218 + i * 28, 33 + j * 28, 212, 13, 13, 1, 0.79);
    }
  for (let i = cover; i < m.vertices.length; i += 4) {
    const z = m.vertices[i]!;
    m.vertices[i] = m.vertices[i + 2]!;
    m.vertices[i + 2] = -z;
  }
  move(390, 0, 0);
  box(m, -210, -345, 328, 420, 690, 34, 0.88, 0.55, 0.79);
  move(0, 0, 257);
  // Front fascia with disc drive and intake fans.
  box(m, -202, -362, 355, 404, 716, 25, 0.35, 0.6, 0.83);
  frame(m, -202, -362, 356, 404, 716, 12, 0.68);
  box(m, -158, -320, 359, 310, 53, 3, 0.81);
  box(m, -137, -300, 360, 216, 10, 0, 0.25);
  box(m, -156, -239, 360, 72, 23, 1, 0.84);
  box(m, -66, -239, 360, 72, 23, 1, 0.84);
  box(m, 106, -250, 361, 44, 44, 4, 0.93);
  move(0, 0, 290);
  for (const y of [-64, 196]) fan(m, 0, y, 360, 121);

  // Lay out the motherboard in its own local XY plane, facing left.
  const start = m.vertices.length;
  startPart = start;
  box(m, -308, -356, 22, 623, 704, 65, 0.22);
  box(m, -280, -309, 53, 375, 418, 32, 0.42);
  frame(m, -280, -309, 54, 375, 418, 12, 0.62);
  move(104, -20, 0);
  box(m, -253, -256, 133, 246, 251, 80, 0.28, 0.58, 0.86);
  move(-479, -40, 0);
  fan(m, -130, -130, 135, 112);
  startPart = m.vertices.length;
  for (const x of [33, 79]) box(m, x, -274, 111, 24, 270, 56, 0.85, 0.79, 0.6);
  move(-241, -107, 0);
  for (const y of [-298, -214, -130])
    box(m, 168, y, 154, 124, 66, 131, 0.58, 0.32, 0.83);
  for (const y of [-282, -198, -114]) box(m, 184, y, 155, 82, 17, 0, 0.88);
  move(0, 0, 34);
  box(m, -281, 39, 176, 400, 76, 122, 0.84, 0.36, 0.72);
  for (let i = 0; i < 10; i++) box(m, -267 + i * 34, 58, 178, 13, 38, 1, 0.28);
  move(-334, 44, 0);
  box(m, -286, 178, 197, 577, 152, 199, 0.36, 0.53, 0.89);
  for (let i = 0; i < 4; i++) box(m, -232, 204 + i * 24, 200, 149, 10, 2, 0.78);
  move(-205, 140, 0);
  for (let i = start; i < m.vertices.length; i += 4) {
    const z = m.vertices[i]!;
    m.vertices[i] = -m.vertices[i + 2]!;
    m.vertices[i + 2] = z;
  }
  return m;
}
