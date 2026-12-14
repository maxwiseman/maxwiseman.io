import { part } from "./channels";
import { Mesh } from "./mesh";
import { box, frame, stroke } from "./parts";

export function rocketry() {
  const m = new Mesh();
  // Test stand with open lattice bracing and walkways.
  box(m, -360, 323, 122, 471, 63, 306, 0.69, 0.31, 0.82);
  for (const x of [-319, -212])
    for (const z of [45, -83]) {
      box(m, x, -296, z, 22, 613, 21, 0.87, 0.68, 0.74);
    }
  for (let i = 0; i < 5; i++) {
    const y = -296 + i * 109;
    stroke(m, -304, y, -200, y + 109, 43, 16, 0.72);
    stroke(m, -200, y, -304, y + 109, 43, 16, 0.57);
    box(m, -318, y, 52, 130, 12, 136, 0.84, 0.35);
  }
  for (const y of [-253, -37, 180]) {
    box(m, -344, y, 65, 248, 23, 161, 0.88, 0.41, 0.73);
    for (const x of [-337, -283, -229, -175, -121])
      box(m, x, y - 40, 59, 8, 47, 7, 0.71);
    box(m, -340, y - 43, 61, 236, 9, 10, 0.8);
  }

  // A research rocket silhouette with contrasting bands and tapered fairing.
  const rocket = m.vertices.length;
  const profile = [
    [-489, 0, 0.55],
    [-414, 35, 0.63],
    [-310, 69, 0.76],
    [-270, 74, 0.78],
    [-263, 74, 0.42],
    [-248, 74, 0.83],
    [-218, 74, 0.88],
    [-213, 74, 0.59],
    [69, 74, 0.59],
    [70, 74, 0.87],
    [115, 74, 0.87],
    [116, 74, 0.45],
    [251, 74, 0.57],
    [256, 74, 0.88],
    [271, 74, 0.86],
    [273, 43, 0.8],
    [317, 56, 0.67],
    [321, 56, 0.88],
  ];
  m.lathe(
    profile.length - 1,
    (u, c, s) => {
      const [y, r, k] = profile[Math.round(u * (profile.length - 1))]! as [
        number,
        number,
        number,
      ];
      return [
        r * c,
        y,
        r * s,
        k + 0.19 * c - 0.27 * Math.exp(-(((c + 0.56) / 0.41) ** 2)),
      ];
    },
    50,
  );
  for (const angle of [0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2]) {
    m.grid(1, 1, (u, v) => {
      const r = 70 + u * 75;
      return [
        Math.cos(angle) * r,
        118 + 146 * v + u * (96 - 67 * v),
        Math.sin(angle) * r,
        0.82 - 0.16 * u,
      ];
    });
  }

  m.rig(rocket, part.rocket);
  const exhaust = m.vertices.length;
  m.lathe(18, (u, c, s) => [c, u, s, 0.82 - u * 0.46], 18);
  m.rig(exhaust, part.plume);
  for (let i = 0; i < 16; i++) {
    const puff = m.vertices.length;
    m.lathe(
      9,
      (u, c, s) => [
        c * Math.sin(u * Math.PI),
        Math.cos(u * Math.PI),
        s * Math.sin(u * Math.PI),
        0.56 + 0.32 * s,
      ],
      12,
    );
    m.rig(puff, part.smoke, i / 16, i % 2 ? 1 : -1, Math.sin(37 * i));
  }
  // Foreground monitor with two illustrative telemetry traces.
  const start = m.vertices.length;
  box(m, 167, 229, 210, 52, 157, 57, 0.8);
  box(m, 86, 388, 248, 234, 21, 117, 0.73, 0.45);
  box(m, 22, 72, 259, 369, 243, 38, 0.22, 0.48, 0.78);
  frame(m, 22, 72, 261, 369, 243, 18, 0.91);
  for (const y of [117, 187, 261]) box(m, 59, y, 262, 288, 6, 0, 0.34);
  frame(m, 22, 72, 220, 369, 243, 13, 0.74);
  for (let j = 0; j < 9; j++) box(m, 98 + j * 24, 109, 219, 10, 52, 1, 0.69);
  const traces = m.vertices.length;
  for (let i = 0; i < 2; i++) {
    const data = i
      ? [0, 1, 1, 1, 1, 6, 6, 6, 5, 5, 4, 4, 4, 4, 4, 1, 1, 0]
      : [0, 0, 1, 1, 5, 8, 5, 6, 4, 5, 3, 4, 2, 2, 1, 0, 0, 0];
    for (let j = 1; j < data.length; j++) {
      const y = 180 + i * 89;
      stroke(
        m,
        45 + 18 * j,
        y - 8 * data[j - 1]!,
        63 + 18 * j,
        y - 8 * data[j]!,
        264,
        11,
        0.95,
      );
    }
  }
  m.rig(traces, part.trace);
  for (let i = start; i < m.vertices.length; i += 4) {
    m.vertices[i] = m.vertices[i]! * 0.87 + 98;
    m.vertices[i + 1] = m.vertices[i + 1]! * 0.87 + 52;
  }
  return m;
}
