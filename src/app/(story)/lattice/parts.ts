import { Mesh } from "./mesh";

// Boxes are specified from the upper left of the near face, extending away
// from the camera. Vary square size across faces to describe the material.
export function box(
  m: Mesh,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  front: number,
  top = front * 0.65,
  side = Math.min(0.92, front + 0.24),
) {
  m.grid(1, 1, (u, v) => [x + u * w, y + v * h, z, front]);
  if (!d) return;
  m.grid(1, 1, (u, v) => [x + u * w, y + v * h, z - d, front]);
  for (const a of [0, 1]) {
    m.grid(1, 1, (u, v) => [x + u * w, y + a * h, z - d * v, a ? side : top]);
    m.grid(1, 1, (u, v) => [x + a * w, y + v * h, z - d * u, side]);
  }
}

export function frame(
  m: Mesh,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  t: number,
  k: number,
) {
  box(m, x, y, z, w, t, 0, k);
  box(m, x, y + h - t, z, w, t, 0, k);
  box(m, x, y + t, z, t, h - t * 2, 0, k);
  box(m, x + w - t, y + t, z, t, h - t * 2, 0, k);
}

export function stroke(
  m: Mesh,
  x: number,
  y: number,
  x2: number,
  y2: number,
  z: number,
  w: number,
  k: number,
) {
  const dx = x2 - x,
    dy = y2 - y,
    q = w / Math.hypot(dx, dy);
  m.grid(1, 1, (u, v) => [
    x + dx * u - (v - 0.5) * dy * q,
    y + dy * u + (v - 0.5) * dx * q,
    z,
    k,
  ]);
}
