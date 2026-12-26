import { tau } from "../../lattice/mesh";
import {
  ball,
  between,
  ease,
  place,
  puppet,
  reach,
  spring,
  still,
  tube,
  turned,
  within,
  type V3,
} from "../../lattice/kit";

// The rainbow lands behind the pot.
const arch = { x: -118, y: 268, inner: 236, band: 37 };
const bands = [0.95, 0.3, 0.72, 0.14, 0.88, 0.42];
const pot: V3 = [196, 0, 60];
const mouth = 26,
  brim = 176;

export function gold() {
  const doll = puppet();
  const steps = 72;
  const rainbow = bands.map((ink, i) => {
    const near = arch.inner + (bands.length - 1 - i) * arch.band;
    return doll.part(
      (m) => {
        // Each band is a curved bar with a face on all four sides.
        const corner: [number, number][] = [
          [near, 34],
          [near + arch.band, 34],
          [near + arch.band, -34],
          [near, -34],
          [near, 34],
        ];
        for (let k = 0; k < 4; k++)
          m.grid(steps, 1, (u, v) => {
            const a = Math.PI * u;
            const [r0, z0] = corner[k]!,
              [r1, z1] = corner[k + 1]!;
            const r = r0 + (r1 - r0) * v;
            return [
              arch.x - r * Math.cos(a),
              arch.y - r * Math.sin(a),
              z0 + (z1 - z0) * v,
              ink,
            ];
          });
      },
      { light: 0.2, rim: 0 },
    );
  });
  const cloud = doll.part(
    (m) => {
      for (const [x, y, z, r] of [
        [-450, 268, 20, 58],
        [-366, 226, 40, 84],
        [-272, 246, 60, 72],
        [-196, 280, 40, 48],
        [-340, 286, 84, 62],
      ] as const)
        ball(m, [x, y, z], [r, r * 0.86, r], 0.3, 12, 24);
    },
    { light: 0.9, rim: 0.7 },
  );
  const kettle = doll.part(
    (m) => {
      turned(
        m,
        [
          [330, 0, 0.9],
          [326, 92, 0.9],
          [292, 158, 0.86],
          [236, 202, 0.84],
          [170, 216, 0.82],
          [104, 206, 0.84],
          [62, 182, 0.86],
          [58, 182, 0.96],
          [58, 208, 0.96],
          [46, 218, 0.96],
          [28, 218, 0.96],
          [18, 208, 0.96],
          [18, 190, 0.96],
          [26, brim, 0.7],
          [100, 168, 0.7],
        ],
        [0, 0, 0],
        56,
      );
      for (let i = 0; i < 3; i++) {
        const a = tau * (i / 3 + 0.09);
        const [x, z] = [Math.cos(a) * 118, Math.sin(a) * 118];
        tube(
          m,
          [
            [x, 286, z, 30],
            [x * 1.16, 326, z * 1.16, 25],
            [x * 1.24, 356, z * 1.24, 20],
          ],
          0.92,
          10,
        );
      }
      for (const side of [-1, 1])
        tube(
          m,
          [
            [side * 196, 92, 0, 10],
            [side * 244, 88, 0, 10],
            [side * 252, 128, 0, 10],
            [side * 206, 150, 0, 10],
          ],
          0.95,
          8,
        );
    },
    { light: 0.62, rim: 0.2 },
  );
  const leaf = doll.part(
    (m) => {
      // A shamrock on the front, wrapped around the belly.
      const petal = (cx: number, cy: number, r: number) =>
        m.grid(20, 1, (u, v) => {
          const x = cx + r * v * Math.cos(tau * u),
            y = cy + r * v * Math.sin(tau * u);
          return [x, y, Math.sqrt(Math.max(0, 219 ** 2 - x * x)), 0];
        });
      petal(0, 136, 33);
      petal(-34, 188, 33);
      petal(34, 188, 33);
      m.grid(1, 4, (u, v) => {
        const x = (u - 0.5) * 18 + 20 * v * v,
          y = 160 + 90 * v;
        return [x, y, Math.sqrt(219 ** 2 - x * x) - 6 * v, 0];
      });
    },
    { light: 0, rim: 0 },
  );
  const heap = doll.part(
    (m) => ball(m, [0, mouth + 18, 0], [brim - 4, 74, brim - 4], 0.5, 10, 26),
    { light: 0.5, rim: 0 },
  );
  // Coins rest on the heap in rings, each leaning its own way.
  type Coin = { rest: V3; yaw: number; pitch: number; roll: number };
  const piles: Coin[] = [];
  for (const [count, r, y] of [
    [13, 138, mouth - 14],
    [9, 92, mouth - 44],
    [5, 46, mouth - 64],
    [1, 0, mouth - 78],
  ] as const)
    for (let i = 0; i < count; i++) {
      const a = tau * (i / count) + r;
      const tip = 0.36 + 0.5 * Math.sin(i * 2.4 + r);
      piles.push({
        rest: [r * Math.cos(a), y, r * Math.sin(a)],
        yaw: a,
        pitch: tip,
        roll: 0.5 * Math.sin(i * 1.7),
      });
    }
  const coins = piles.map((home) => ({
    ...home,
    part: doll.part(
      (m) =>
        turned(
          m,
          [
            [-9, 0, 0.14],
            [-9, 28, 0.14],
            [-9, 29, 0.62],
            [-9, 34, 0.62],
            [-9, 35, 0.2],
            [-9, 48, 0.24],
            [-9, 48, 0.95],
            [9, 48, 0.95],
            [9, 48, 0.24],
            [9, 35, 0.2],
            [9, 34, 0.62],
            [9, 29, 0.62],
            [9, 28, 0.14],
            [9, 0, 0.14],
          ],
          [0, 0, 0],
          18,
        ),
      { light: 0.5, rim: 0 },
    ),
    wait: 0,
    // Height above the heap, and a throw that returns to the same spot.
    air: 0,
    time: 9,
    up: 0,
    out: [0, 0] as [number, number],
    twist: 0,
  }));

  const squash = spring(240, 9, 1),
    tilt = spring(70, 5);
  let since = 99,
    shimmer = 0,
    ripple = 0;
  const pull = 1500;
  const away = (coin: (typeof coins)[number]) =>
    coin.time < (2 * coin.up) / pull;
  function toss(coin: (typeof coins)[number], up: number, out: number) {
    if (away(coin)) return;
    const a = between(0, tau);
    coin.time = 0;
    coin.up = up;
    coin.out = [Math.cos(a) * out, Math.sin(a) * out * 0.7];
    coin.twist = Math.round(between(1, 3.4)) * (Math.random() < 0.5 ? -1 : 1);
  }

  return doll.toy(
    ({ dt, time, x, y, vx, vy, active }) => {
      since += dt;
      shimmer += dt * (since < 2.4 ? 2.6 : 0.5);
      // Rattle the pot by brushing past it.
      const near = active && Math.hypot(x - pot[0], y - 130) < 270;
      if (near) tilt.v += reach(vx * 0.0021, 4) * dt * 14;
      tilt.to(0, dt);
      if (since > 0.12 && since < 0.12 + dt * 1.5) squash.v = 4.4;
      squash.to(since < 0.12 ? 0.82 : 1, dt);
      ripple = Math.max(0, ripple - dt * 1.4);
      const lean = tilt.x + 0.012 * Math.sin(time * 1.2);
      const k = squash.x;
      const at = place(pot, { roll: lean, size: [2 - k, k, 2 - k] }, [
        lean > 0 ? 110 : -110,
        356,
        0,
      ]);
      kettle.at = leaf.at = heap.at = at;
      cloud.at = place([5 * Math.sin(time * 0.6), 6 * Math.sin(time * 0.9), 0]);

      // Bands brighten in turn, running toward the gold.
      rainbow.forEach((part, i) => {
        part.at = still;
        part.warp = (p, n) => {
          const u = (n % (steps + 1)) / steps;
          const run = Math.sin(u * 9 - shimmer * 3.4 + i * 0.55);
          p[3]! *= 1 - 0.3 * Math.max(0, run) ** 3;
          // Pluck it and a wave travels along.
          const swayed = 10 * ripple * Math.sin(u * 22 - time * 26 + i);
          p[0]! -= swayed * Math.cos(Math.PI * u) * Math.sin(Math.PI * u);
          p[1]! -= swayed * Math.sin(Math.PI * u) ** 2;
        };
      });
      const d = Math.hypot(x - arch.x, y - arch.y);
      if (
        active &&
        y < arch.y &&
        d > arch.inner &&
        d < arch.inner + arch.band * bands.length
      )
        ripple = Math.min(1, ripple + Math.hypot(vx, vy) * dt * 0.006);

      coins.forEach((coin, i) => {
        coin.wait -= dt;
        if (since < 1.5 && coin.wait < 0 && !away(coin) && dt)
          if (Math.random() < dt * 5.5) {
            toss(coin, between(700, 1130), between(20, 105));
            coin.wait = 0.2;
          }
        // Gold jumps at the pointer, and now and then all by itself.
        const gap = Math.hypot(pot[0] + coin.rest[0] - x, coin.rest[1] - y);
        if (near && gap < 84 && coin.wait < 0) {
          toss(coin, between(330, 520), 14);
          coin.wait = 0.6;
        }
        if (dt && Math.random() < dt * 0.02) toss(coin, 260, 8);
        coin.time += dt;
        const flight = (2 * coin.up) / pull;
        const flying = away(coin);
        const t = flying ? coin.time / flight : 0;
        const h = flying
          ? coin.up * coin.time - (pull / 2) * coin.time ** 2
          : 0;
        // Drift out and come back in, so nothing misses the pot.
        const s = Math.sin(Math.PI * t);
        coin.part.at = within(
          at,
          place(
            [
              coin.rest[0] + coin.out[0] * s,
              coin.rest[1] - h,
              coin.rest[2] + coin.out[1] * s,
            ],
            {
              yaw: coin.yaw,
              pitch: coin.pitch + tau * coin.twist * ease(t),
              roll: coin.roll + 0.03 * Math.sin(time * 2 + i) * (near ? 3 : 1),
            },
          ),
        );
      });
    },
    () => {
      if (since > 1.3) since = 0;
      ripple = 1;
    },
  );
}
