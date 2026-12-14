// Model space is 1000 units across. Y points down, Z toward the viewer.
// Ink is the linear fraction of a lattice cell covered by a square.
export type Vertex = [x: number, y: number, z: number, ink: number];
export type Surface = (u: number, v: number) => Vertex;
export type Camera = {
  yaw: number;
  pitch: number;
  scale: number;
  x: number;
  y: number;
};

export const tau = Math.PI * 2;
export const clamp = (x: number) => Math.min(1, Math.max(0, x));

export class Mesh {
  vertices: number[] = [];
  triangles: number[] = [];
  joints: number[] = [];

  // Assign a motion channel and pivot to the most recently built part.
  rig(start: number, channel: number, x = 0, y = 0, z = 0) {
    for (let i = start; i < this.vertices.length; i += 4) {
      this.joints[i] = x;
      this.joints[i + 1] = y;
      this.joints[i + 2] = z;
      this.joints[i + 3] = channel;
    }
  }

  grid(cols: number, rows: number, at: Surface) {
    const first = this.vertices.length / 4;
    for (let j = 0; j <= rows; j++) {
      for (let i = 0; i <= cols; i++) {
        const [x, y, z, ink] = at(i / cols, j / rows);
        this.vertices.push(x, y, z, clamp(ink));
        this.joints.push(0, 0, 0, 0);
        if (j && i) {
          const d = first + j * (cols + 1) + i;
          const a = d - cols - 2;
          this.triangles.push(a, a + 1, d, a, d, d - 1);
        }
      }
    }
  }

  // Use the angle around each elliptical cross-section for material details.
  lathe(
    n: number,
    at: (u: number, c: number, s: number) => Vertex,
    sides = 36,
  ) {
    this.grid(sides, n, (v, u) => at(u, Math.cos(v * tau), Math.sin(v * tau)));
  }
}

// Interpolate rows of control points with a uniform Catmull–Rom spline.
export function spline(keys: number[][], t: number): number[] {
  const p = clamp(t) * (keys.length - 1);
  const i = Math.min(keys.length - 2, Math.floor(p)),
    u = p - i;
  const a = keys[Math.max(0, i - 1)]!,
    b = keys[i]!,
    c = keys[i + 1]!,
    d = keys[Math.min(keys.length - 1, i + 2)]!;
  return b.map((v, k) => {
    const start = (c[k]! - a[k]!) * 0.5,
      end = (d[k]! - v) * 0.5;
    return (
      v +
      u *
        (start +
          u *
            (3 * (c[k]! - v) -
              2 * start -
              end +
              u * (2 * (v - c[k]!) + start + end)))
    );
  });
}
