import { type Camera, type Mesh } from "./mesh";

export type Square = { x: number; y: number; z: number; size: number };

// Rasterize only a few depth samples per square, independent of display DPI.
// Nearest-surface testing prevents back faces from showing through the lattice.
export function sample(mesh: Mesh, camera: Camera, columns: number): Square[] {
  const sub = 3;
  const width = columns * sub;
  const depth = new Float32Array(width * width).fill(-Infinity);
  const ink = new Float32Array(depth.length);
  const { yaw, pitch, x, y, scale } = camera;
  const c = Math.cos(yaw),
    s = Math.sin(yaw),
    v = Math.sin(pitch),
    u = Math.cos(pitch);
  const points = mesh.vertices;
  const screen = new Float32Array(points.length);
  for (let i = 0; i < points.length; i += 4) {
    const a = points[i]!,
      b = points[i + 1]!,
      z = points[i + 2]!;
    const d = z * c - a * s;
    screen[i] = (((a * c + z * s) * scale + x) * width) / 1000 - 0.5;
    screen[i + 1] = (((b * u + d * v) * scale + y) * width) / 1000 - 0.5;
    screen[i + 2] = ((d * u - b * v) * scale) / 1000;
    screen[i + 3] = points[i + 3]!;
  }
  const faces = mesh.triangles;
  for (let f = 0; f < faces.length; f += 3) {
    const a = faces[f]! * 4,
      b = faces[f + 1]! * 4,
      c = faces[f + 2]! * 4;
    const ax = screen[a]!,
      ay = screen[a + 1]!,
      az = screen[a + 2]!,
      ai = screen[a + 3]!;
    const bx = screen[b]!,
      by = screen[b + 1]!,
      cx = screen[c]!,
      cy = screen[c + 1]!;
    const x0 = Math.max(0, Math.ceil(Math.min(ax, bx, cx))),
      x1 = Math.min(width - 1, Math.max(ax, bx, cx));
    const y0 = Math.max(0, Math.ceil(Math.min(ay, by, cy))),
      y1 = Math.min(width - 1, Math.max(ay, by, cy));
    const det = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
    if (Math.abs(det) < 1e-8 || x0 > x1 || y0 > y1) continue;
    const dx = (cy - ay) / det,
      dy = (ax - cx) / det,
      ex = (ay - by) / det,
      ey = (bx - ax) / det;
    for (let j = y0; j <= y1; j++) {
      let k = width * j + x0,
        l = (x0 - ax) * dx + (j - ay) * dy,
        m = (x0 - ax) * ex + (j - ay) * ey;
      for (let i = x0; i <= x1; i++, k++, l += dx, m += ex) {
        if (l < -0.00001 || m < -0.00001 || l + m > 1.00001) continue;
        const z = az + l * (screen[b + 2]! - az) + m * (screen[c + 2]! - az);
        if (z <= depth[k]!) continue;
        depth[k] = z;
        ink[k] = ai + l * (screen[b + 3]! - ai) + m * (screen[c + 3]! - ai);
      }
    }
  }
  const cloud: Square[] = [];
  for (let row = 0; row < columns; row++)
    for (let col = 0; col < columns; col++) {
      const first = sub * (row * width + col);
      let area = 0,
        z = -Infinity;
      for (let h = 0; h < sub; h++)
        for (let w = 0; w < sub; w++) {
          const k = first + h * width + w;
          area += ink[k]! ** 2;
          z = Math.max(z, depth[k]!);
        }
      const side = Math.sqrt(area) / sub;
      if (side > 0.085)
        cloud.push({
          x: (col + 0.5) / columns,
          y: (row + 0.5) / columns,
          z,
          size: side / columns,
        });
    }
  return cloud;
}
