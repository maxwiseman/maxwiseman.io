import { clamp, Mesh, spline, tau, type Vertex } from "./mesh";
import type { Input, Toy } from "./toy";

// A toy is a mesh cut into parts. Every frame gives each part a place, then
// writes the moved and relit vertices for the lattice to sample.
export type V3 = [x: number, y: number, z: number];
// Three rows of a rotation and scale, each followed by its offset.
export type Matrix = readonly number[];
type Turn = {
  yaw?: number;
  pitch?: number;
  roll?: number;
  size?: number | V3;
};
export function place(
  [x, y, z]: V3,
  { yaw = 0, pitch = 0, roll = 0, size = 1 }: Turn = {},
  [px, py, pz]: V3 = [0, 0, 0],
): Matrix {
  const cy = Math.cos(yaw),
    sy = Math.sin(yaw),
    cp = Math.cos(pitch),
    sp = Math.sin(pitch),
    cr = Math.cos(roll),
    sr = Math.sin(roll);
  const [a, b, c] = typeof size === "number" ? [size, size, size] : size;
  const m = [
    (cy * cr + sy * sp * sr) * a,
    (sy * sp * cr - cy * sr) * b,
    sy * cp * c,
    0,
    cp * sr * a,
    cp * cr * b,
    -sp * c,
    0,
    (cy * sp * sr - sy * cr) * a,
    (sy * sr + cy * sp * cr) * b,
    cy * cp * c,
    0,
  ];
  // Turn around the pivot, then move.
  m[3] = x + px - (m[0]! * px + m[1]! * py + m[2]! * pz);
  m[7] = y + py - (m[4]! * px + m[5]! * py + m[6]! * pz);
  m[11] = z + pz - (m[8]! * px + m[9]! * py + m[10]! * pz);
  return m;
}
export const still: Matrix = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0];
export function within(a: Matrix, b: Matrix): Matrix {
  const m: number[] = [];
  for (let r = 0; r < 12; r += 4)
    for (let c = 0; c < 4; c++)
      m.push(
        a[r]! * b[c]! +
          a[r + 1]! * b[c + 4]! +
          a[r + 2]! * b[c + 8]! +
          (c === 3 ? a[r + 3]! : 0),
      );
  return m;
}
export const apply = (m: Matrix, [x, y, z]: V3): V3 => [
  m[0]! * x + m[1]! * y + m[2]! * z + m[3]!,
  m[4]! * x + m[5]! * y + m[6]! * z + m[7]!,
  m[8]! * x + m[9]! * y + m[10]! * z + m[11]!,
];

type Finish = {
  // How much a face darkens as it turns from the light, and how heavy the
  // squares get where the surface curves out of sight.
  light?: number;
  rim?: number;
};
// Bend a vertex before its part moves. `at` holds x, y, z and ink.
type Warp = (at: Float64Array, index: number) => void;
export type Part = {
  at: Matrix;
  ink: number;
  shown: boolean;
  warp?: Warp;
};
// A part cut from a finished model, with the pivot and channel it was given.
export type Cut = Part & { joint: V3; channel: number; center: V3 };

const lamp: V3 = [-0.5, -0.62, 0.605];
export function puppet(mesh = new Mesh()) {
  const parts: (Part & {
    start: number;
    end: number;
    light: number;
    rim: number;
  })[] = [];
  let base: Float32Array | undefined, normals: Float32Array;
  let vertices: Float32Array;

  function part(
    draw: (mesh: Mesh) => void,
    { light = 0.36, rim = 0.3 }: Finish = {},
  ): Part {
    const start = mesh.vertices.length;
    draw(mesh);
    const end = mesh.vertices.length;
    const made = { at: still, ink: 1, shown: true, start, end, light, rim };
    parts.push(made);
    return made;
  }
  // Cut a finished model wherever its joints change. It keeps its own shading.
  const cuts: Cut[] = [];
  for (let i = 0, start = 0; i < mesh.joints.length; i += 4) {
    const next = i + 4;
    if (
      next < mesh.joints.length &&
      [0, 1, 2, 3].every((j) => mesh.joints[i + j] === mesh.joints[next + j])
    )
      continue;
    const [x, y, z, channel] = mesh.joints.slice(i, next) as Vertex;
    const middle = (axis: number) => {
      let low = Infinity,
        high = -Infinity;
      for (let j = start + axis; j < next; j += 4) {
        low = Math.min(low, mesh.vertices[j]!);
        high = Math.max(high, mesh.vertices[j]!);
      }
      return (low + high) / 2;
    };
    const cut = {
      at: still,
      ink: 1,
      shown: true,
      joint: [x, y, z] as V3,
      center: [middle(0), middle(1), middle(2)] as V3,
      channel,
      start,
      end: next,
      light: 0,
      rim: 0,
    };
    parts.push(cut);
    cuts.push(cut);
    start = next;
  }
  function settle() {
    base = new Float32Array(mesh.vertices);
    vertices = new Float32Array(base.length);
    normals = new Float32Array(base.length);
    const { triangles } = mesh;
    for (let i = 0; i < triangles.length; i += 3) {
      const [a, b, c] = [0, 1, 2].map((j) => triangles[i + j]! * 4) as V3;
      const ux = base[b]! - base[a]!,
        uy = base[b + 1]! - base[a + 1]!,
        uz = base[b + 2]! - base[a + 2]!,
        vx = base[c]! - base[a]!,
        vy = base[c + 1]! - base[a + 1]!,
        vz = base[c + 2]! - base[a + 2]!;
      for (const v of [a, b, c]) {
        normals[v]! += uy * vz - uz * vy;
        normals[v + 1]! += uz * vx - ux * vz;
        normals[v + 2]! += ux * vy - uy * vx;
      }
    }
  }
  const at = new Float64Array(4);
  function draw([yaw, pitch]: readonly [number, number], dark: boolean) {
    // Squares are light on dark paper, so a lit surface needs larger ones.
    const glow = dark ? -1 : 1,
      outline = dark ? 0.35 : 1;
    if (!base) settle();
    const c = Math.cos(yaw),
      s = Math.sin(yaw),
      u = Math.cos(pitch),
      v = Math.sin(pitch);
    for (const p of parts) {
      const m = p.at;
      if (!p.shown) {
        // Parts that are away collapse to a point and draw nothing.
        vertices.fill(0, p.start, p.end);
        continue;
      }
      for (let i = p.start, n = 0; i < p.end; i += 4, n++) {
        at[0] = base![i]!;
        at[1] = base![i + 1]!;
        at[2] = base![i + 2]!;
        at[3] = base![i + 3]!;
        p.warp?.(at, n);
        const [x, y, z, ink] = at as unknown as Vertex;
        vertices[i] = m[0]! * x + m[1]! * y + m[2]! * z + m[3]!;
        vertices[i + 1] = m[4]! * x + m[5]! * y + m[6]! * z + m[7]!;
        vertices[i + 2] = m[8]! * x + m[9]! * y + m[10]! * z + m[11]!;
        if (!p.light && !p.rim) {
          vertices[i + 3] = clamp(ink * p.ink);
          continue;
        }
        const nx = normals[i]!,
          ny = normals[i + 1]!,
          nz = normals[i + 2]!;
        // Light the part where it stands now, from over the reader’s shoulder.
        const wx = m[0]! * nx + m[1]! * ny + m[2]! * nz,
          wy = m[4]! * nx + m[5]! * ny + m[6]! * nz,
          wz = m[8]! * nx + m[9]! * ny + m[10]! * nz;
        const d = wz * c - wx * s;
        const ex = wx * c + wz * s,
          ey = wy * u + d * v,
          ez = d * u - wy * v;
        const length =
          (ez < 0 ? -1 : 1) * (Math.sqrt(ex * ex + ey * ey + ez * ez) || 1);
        const lit = (ex * lamp[0] + ey * lamp[1] + ez * lamp[2]) / length;
        const edge = 1 - ez / length;
        vertices[i + 3] = clamp(
          (ink * (1 + glow * p.light * (0.45 - lit)) +
            (ink > 0 ? outline * p.rim * edge * edge * edge : 0)) *
            p.ink,
        );
      }
    }
  }
  return {
    part,
    cuts,
    named: (channel: number) => cuts.filter((cut) => cut.channel === channel),
    // Finish the toy with a function that poses the parts.
    toy(
      // Return true once the model is back at rest and has nothing to do.
      pose: (input: Input) => boolean | void,
      tap?: Toy["tap"],
      extra?: Pick<Toy, "key" | "lean">,
    ): Toy {
      let still = false;
      const frame = (now: Input) => {
        still = pose(now) === true;
        draw(now.view, now.dark);
      };
      frame(rest());
      return {
        mesh,
        get vertices() {
          return vertices;
        },
        get still() {
          return still;
        },
        frame,
        tap,
        ...extra,
      };
    },
  };
}

export const rest = (): Input => ({
  dt: 0,
  time: 0,
  x: 0,
  y: 0,
  vx: 0,
  vy: 0,
  active: false,
  held: false,
  quiet: 0,
  dark: false,
  spin: 0,
  view: [0, 0],
});

// Where a point on the model lands in the reader’s view, in the same units as
// the pointer. The third number is how close it is.
export function seen(
  [x, y, z]: V3,
  [yaw, pitch]: readonly [number, number],
): V3 {
  const c = Math.cos(yaw),
    s = Math.sin(yaw),
    u = Math.cos(pitch),
    v = Math.sin(pitch);
  const d = z * c - x * s;
  return [x * c + z * s, y * u + d * v, d * u - y * v];
}

// Shapes. Ink is a number, or a function of where it lands on the surface.
type Paint = number | ((u: number, c: number, s: number) => number);
const paint = (ink: Paint, u: number, c: number, s: number) =>
  typeof ink === "number" ? ink : ink(u, c, s);

export function ball(
  m: Mesh,
  [x, y, z]: V3,
  size: number | V3,
  ink: Paint,
  rows = 12,
  sides = 22,
) {
  const [rx, ry, rz] = typeof size === "number" ? [size, size, size] : size;
  m.lathe(
    rows,
    (u, c, s) => {
      const r = Math.sin(Math.PI * u);
      return [
        x + rx * r * c,
        y - ry * Math.cos(Math.PI * u),
        z + rz * r * s,
        paint(ink, u, c, s),
      ];
    },
    sides,
  );
}
// Revolve a profile around the vertical axis. Repeat a ring for a hard edge.
export function turned(
  m: Mesh,
  rings: [y: number, r: number, ink: number][],
  [x, , z]: V3 = [0, 0, 0],
  sides = 40,
  mark: (ink: number, i: number, c: number, s: number) => number = (ink) => ink,
) {
  m.lathe(
    rings.length - 1,
    (u, c, s) => {
      const i = Math.round(u * (rings.length - 1));
      const [y, r, ink] = rings[i]!;
      return [x + r * c, y, z + r * s, mark(ink, i, c, s)];
    },
    sides,
  );
}
// Follow a curved line. Each key is a point and the radius there.
export function tube(
  m: Mesh,
  keys: [x: number, y: number, z: number, r: number][],
  ink: Paint,
  sides = 10,
  steps = (keys.length - 1) * 5,
) {
  const line = Array.from(
    { length: steps + 1 },
    (_, i) => spline(keys, i / steps) as Vertex,
  );
  m.lathe(
    steps + 2,
    (u, c, s) => {
      const ring = Math.round(u * (steps + 2)) - 1;
      const i = Math.min(steps, Math.max(0, ring));
      const [x, y, z] = line[i]!;
      const r = ring === i ? line[i]![3] : 0;
      const a = line[Math.max(0, i - 1)]!,
        b = line[Math.min(steps, i + 1)]!;
      const [tx, ty, tz] = unit([b[0] - a[0], b[1] - a[1], b[2] - a[2]]);
      const up: V3 = Math.abs(tz) > 0.8 ? [0, 1, 0] : [0, 0, 1];
      const [ax, ay, az] = unit(cross(up, [tx, ty, tz]));
      const [bx, by, bz] = cross([tx, ty, tz], [ax, ay, az]);
      return [
        x + r * (ax * c + bx * s),
        y + r * (ay * c + by * s),
        z + r * (az * c + bz * s),
        paint(ink, i / steps, c, s),
      ];
    },
    sides,
  );
}
export function block(
  m: Mesh,
  [x, y, z]: V3,
  [w, h, d]: V3,
  ink: number,
  inks: { x?: number; y?: number; z?: number } = {},
) {
  for (const a of [-0.5, 0.5]) {
    m.grid(1, 1, (u, v) => [
      x + (u - 0.5) * w,
      y + (v - 0.5) * h,
      z + a * d,
      inks.z ?? ink,
    ]);
    m.grid(1, 1, (u, v) => [
      x + (u - 0.5) * w,
      y + a * h,
      z + (v - 0.5) * d,
      inks.y ?? ink,
    ]);
    m.grid(1, 1, (u, v) => [
      x + a * w,
      y + (v - 0.5) * h,
      z + (u - 0.5) * d,
      inks.x ?? ink,
    ]);
  }
}
// Cut an outline from a sheet with some thickness, or puff it like a pillow.
export function slab(
  m: Mesh,
  outline: (u: number) => readonly [number, number],
  depth: number,
  ink: number | ((v: number, x: number, y: number) => number),
  options: { puff?: number; sides?: number; rows?: number } = {},
) {
  const { puff = 0, sides = 40 } = options;
  const { rows = puff ? 8 : 1 } = options;
  const shade = (v: number, x: number, y: number) =>
    typeof ink === "number" ? ink : ink(v, x, y);
  for (const face of [1, -1])
    m.grid(sides, rows, (u, v) => {
      const [x, y] = outline(u);
      const rise = puff * Math.sqrt(1 - v * v);
      return [x * v, y * v, face * (depth / 2 + rise), shade(v, x * v, y * v)];
    });
  if (depth)
    m.grid(sides, 1, (u, v) => {
      const [x, y] = outline(u);
      return [x, y, (v - 0.5) * depth, shade(1, x, y)];
    });
}
export const heartLine =
  (size: number) =>
  (u: number): readonly [number, number] => {
    const t = tau * u;
    return [
      (size * 16 * Math.sin(t) ** 3) / 16,
      (-size *
        (13 * Math.cos(t) -
          5 * Math.cos(2 * t) -
          2 * Math.cos(3 * t) -
          Math.cos(4 * t))) /
        16,
    ];
  };

export const cross = (a: V3, b: V3): V3 => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
export function unit([x, y, z]: V3): V3 {
  const l = Math.hypot(x, y, z) || 1;
  return [x / l, y / l, z / l];
}

// Movement.
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const ease = (t: number) => clamp(t) ** 2 * (3 - 2 * clamp(t));
// Rise between a and b, hold, then fall between c and d.
export const swell = (t: number, a: number, b: number, c: number, d: number) =>
  ease((t - a) / (b - a)) * (1 - ease((t - c) / (d - c)));
export const clampUp = (n: number) => Math.max(0, n);
export const between = (a: number, b: number) => a + (b - a) * Math.random();
export const reach = (n: number, limit = 1) =>
  Math.min(limit, Math.max(-limit, n));

export function spring(stiffness: number, damping: number, rest = 0) {
  return {
    x: rest,
    v: 0,
    to(target: number, dt: number) {
      // Small steps keep a stiff spring steady through a slow frame.
      const steps = Math.ceil(dt / 0.008);
      for (let i = 0; i < steps; i++) {
        const h = dt / steps;
        this.v += ((target - this.x) * stiffness - this.v * damping) * h;
        this.x += this.v * h;
      }
      return this.x;
    },
  };
}
// Look at the pointer. Without one, glance around the page now and then.
export function gaze(stiffness = 60, damping = 13) {
  const x = spring(stiffness, damping),
    y = spring(stiffness, damping);
  return {
    x,
    y,
    follow(input: Input, from: readonly [number, number] = [0, 0]) {
      const beat = Math.floor(input.time / 2.2);
      const guess = (n: number) => Math.sin(beat * n) * 0.6;
      const [tx, ty] = input.active
        ? [reach((input.x - from[0]) / 420), reach((input.y - from[1]) / 420)]
        : [guess(12.9), guess(78.2) * 0.4];
      x.to(tx, input.dt);
      y.to(ty, input.dt);
    },
  };
}
export const blink = (time: number, every = 3.4) => {
  const t = time % every;
  return 1 - 0.92 * swell(t, every - 0.2, every - 0.12, every - 0.1, every);
};

// A pale face with dark eyes turns into a negative on dark paper. Swap them so
// the face is always the bright part.
export function features(face: Part[], eyes: Part[], glints: Part[] = []) {
  return (dark: boolean, bright: number) => {
    for (const part of face) part.ink = dark ? bright : 1;
    for (const part of eyes) part.ink = dark ? 0 : 1;
    for (const part of glints) part.ink = dark ? 0.9 : 0;
  };
}

// A few loose pieces, like feathers or stardust, that fly off and vanish.
export function flecks(pieces: Part[]) {
  const loose = pieces.map((part) => ({
    part,
    age: 0,
    life: 0,
    size: 1,
    at: [0, 0, 0] as V3,
    by: [0, 0, 0] as V3,
    twist: [0, 0] as [number, number],
  }));
  for (const { part } of loose) part.shown = false;
  let next = 0;
  return {
    emit(at: V3, by: V3, life: number, size = 1, spin = 4) {
      const fleck = loose[next++ % loose.length]!;
      Object.assign(fleck, {
        age: 0,
        life,
        size,
        at: [...at],
        by: [...by],
        twist: [between(-spin, spin), between(-spin, spin)],
      });
    },
    frame(
      dt: number,
      { gravity = 0, drag = 0, sway = 0 },
      parent: Matrix = still,
    ) {
      for (const f of loose) {
        f.age += dt;
        f.part.shown = f.age < f.life;
        if (!f.part.shown) continue;
        const slow = Math.exp(-dt * drag);
        f.by = [f.by[0] * slow, f.by[1] * slow + gravity * dt, f.by[2] * slow];
        for (let i = 0; i < 3; i++) f.at[i]! += f.by[i]! * dt;
        const t = f.age / f.life;
        const wave = sway * Math.sin(f.age * 4 + f.twist[0] * 9);
        f.part.at = within(
          parent,
          place([f.at[0] + wave, f.at[1], f.at[2]], {
            yaw: f.twist[0] * f.age,
            roll: f.twist[1] * f.age * 0.6,
            size: f.size * ease(t / 0.12) * (1 - ease((t - 0.6) / 0.4)),
          }),
        );
      }
    },
  };
}
