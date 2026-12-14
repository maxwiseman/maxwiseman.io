import { Mesh, tau } from "../../lattice/mesh";

export type XYZ = [number, number, number];

// Revolve a profile around the Z axis. The third coordinate specifies the
// fraction of a lattice square filled by each band of the material.
export function dial(
  m: Mesh,
  x: number,
  y: number,
  z: number,
  profile: XYZ[],
  sides = 48,
) {
  m.lathe(
    profile.length - 1,
    (u, c, s) => {
      const [r, d, k] = profile[Math.round(u * (profile.length - 1))]!;
      return [x + r * c, y + r * s, z + d, k + 0.07 * c + 0.05 * s];
    },
    sides,
  );
}

export function rod(m: Mesh, from: XYZ, to: XYZ, r: number, ink: number) {
  const [a, b, c] = from,
    [x, y, z] = to;
  const dx = x - a,
    dy = y - b,
    dz = z - c;
  const len = Math.hypot(dx, dy, dz);
  const flat = Math.hypot(dx, dy);
  const h = flat ? dx / flat : 1,
    k = flat ? dy / flat : 0;
  m.lathe(
    3,
    (t, cos, sin) => {
      const u = Math.min(1, Math.max(0, 3 * t - 1));
      const radius = t === 0 || t === 1 ? 0 : r;
      return [
        a + u * dx + radius * (cos * k + (sin * h * dz) / len),
        b + u * dy + radius * (-cos * h + (sin * k * dz) / len),
        c + u * dz - (radius * sin * flat) / len,
        ink + 0.13 * cos + 0.07 * sin,
      ];
    },
    12,
  );
}

export function ring(
  m: Mesh,
  x: number,
  y: number,
  z: number,
  r: number,
  thickness: number,
  ink: number,
) {
  m.grid(60, 12, (u, v) => {
    const a = tau * u,
      b = tau * v;
    const radius = r + thickness * Math.cos(b);
    return [
      x + radius * Math.cos(a),
      y + radius * Math.sin(a),
      z + thickness * Math.sin(b),
      ink + 0.15 * Math.cos(b) + 0.11 * Math.sin(a),
    ];
  });
}

export function turn(
  m: Mesh,
  start: number,
  map: (x: number, y: number, z: number) => XYZ,
) {
  const p = m.vertices;
  for (let i = start; i < p.length; i += 4) {
    const [x, y, z] = map(p[i]!, p[i + 1]!, p[i + 2]!);
    p[i] = x;
    p[i + 1] = y;
    p[i + 2] = z;
  }
}

// Scale each axis separately to give the surface its own silhouette.
export function ellipsoid(
  m: Mesh,
  x: number,
  y: number,
  z: number,
  rx: number,
  ry: number,
  rz: number,
  ink: number,
) {
  m.lathe(
    20,
    (u, c, s) => {
      const a = Math.PI * (u - 0.5),
        t = Math.cos(a);
      return [
        x + rx * c * t,
        y + ry * Math.sin(a),
        z + rz * s * t,
        ink + 0.14 * c * t + 0.21 * Math.sin(a) - 0.12 * s * t,
      ];
    },
    32,
  );
}

// Extrude a convex outline from its visible face towards the back.
export function plate(
  m: Mesh,
  shape: [number, number][],
  z: number,
  depth: number,
  ink: number,
) {
  const [cx, cy] = shape.reduce<[number, number]>(
    ([x, y], [a, b]) => [x + a / shape.length, y + b / shape.length],
    [0, 0],
  );
  for (const [i, [x, y]] of shape.entries()) {
    const [a, b] = shape[(i + 1) % shape.length]!;
    for (const d of depth ? [0, depth] : [0])
      m.grid(1, 1, (t, k) => [
        cx + (x + (a - x) * t - cx) * k,
        cy + (y + (b - y) * t - cy) * k,
        z - d,
        ink,
      ]);
    if (depth)
      m.grid(1, 1, (t, k) => [
        x + (a - x) * t,
        y + (b - y) * t,
        z - k * depth,
        ink + 0.23 * (1 - (a - x) / Math.hypot(b - y, a - x)),
      ]);
  }
}

export function roll(
  m: Mesh,
  start: number,
  angle: number,
  dx = 0,
  dy = 0,
  dz = 0,
) {
  const c = Math.cos(angle),
    s = Math.sin(angle);
  turn(m, start, (x, y, z) => [x * c - y * s + dx, y * c + x * s + dy, z + dz]);
}
