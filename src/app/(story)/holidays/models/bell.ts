import { tau } from "../../lattice/mesh";
import {
  ball,
  between,
  block,
  ease,
  flecks,
  place,
  puppet,
  reach,
  slab,
  spring,
  tube,
  turned,
  type V3,
} from "../../lattice/kit";

// It hangs from the middle of the beam.
const pivot: V3 = [0, -296, 0];
const profile: [y: number, r: number, ink: number][] = [
  [-214, 0, 0.66],
  [-212, 88, 0.66],
  [-200, 124, 0.68],
  [-172, 144, 0.66],
  [-166, 152, 0.94],
  [-154, 154, 0.94],
  [-148, 148, 0.66],
  [-108, 154, 0.62],
  [-102, 161, 0.94],
  [-92, 162, 0.94],
  [-86, 157, 0.62],
  [-20, 166, 0.6],
  [60, 180, 0.6],
  [130, 204, 0.6],
  [176, 232, 0.62],
  [182, 243, 0.94],
  [194, 248, 0.94],
  [200, 248, 0.62],
  [232, 276, 0.64],
  [252, 286, 0.96],
  [268, 284, 0.96],
  [268, 262, 0.86],
  [150, 186, 0.9],
  [0, 140, 0.95],
];
function radius(y: number) {
  const i = Math.max(
    1,
    profile.findIndex((ring) => ring[0] >= y),
  );
  const [y0, r0] = profile[i - 1]!,
    [y1, r1] = profile[i]!;
  return r0 + ((r1 - r0) * (y - y0)) / (y1 - y0 || 1);
}

export function bell() {
  const doll = puppet();
  const metal = doll.part(
    (m) =>
      turned(m, profile, [0, 0, 0], 72, (ink, i, c, s) => {
        // The inscription runs around the crown in two rows.
        const a = Math.atan2(s, c);
        return i === 7 && Math.sin(a * 26) > 0 ? 0.24 : ink;
      }),
    { light: 0.74, rim: 0.4 },
  );
  // Wrap the famous crack around the front of the metal.
  const crack = doll.part(
    (m) => {
      const path = [
        [268, 0.06, 0.05],
        [236, 0.1, 0.055],
        [204, 0.05, 0.055],
        [170, 0.09, 0.055],
        [128, 0.04, 0.05],
        [90, 0.09, 0.045],
        [48, 0.03, 0.04],
        [10, 0.07, 0.03],
        [-30, 0.04, 0.006],
      ] as const;
      m.grid(4, path.length - 1, (u, v) => {
        const [y, a, half] = path[Math.round(v * (path.length - 1))]!;
        const angle = a + (u - 0.5) * 2 * half;
        const r = radius(y) + 3;
        return [r * Math.sin(angle), y, r * Math.cos(angle), 0];
      });
    },
    { light: 0, rim: 0 },
  );
  const beam = doll.part(
    (m) => {
      // A curved oak yoke with grain along its length, strapped to the bell.
      const arc = (u: number) => 58 * (2 * u - 1) ** 2;
      const x = (u: number) => 330 * (2 * u - 1);
      const thick = (u: number) => 58 - 20 * (2 * u - 1) ** 2;
      const grain = (u: number, v: number) =>
        0.62 + 0.22 * Math.sin(v * 21 + Math.sin(u * 7) * 2.4);
      for (const s of [-1, 1]) {
        m.grid(40, 10, (u, v) => [
          x(u),
          -304 + arc(u) + thick(u) * (2 * v - 1),
          s * 56,
          grain(u, v),
        ]);
        m.grid(40, 6, (u, v) => [
          x(u),
          -304 + arc(u) + s * thick(u),
          56 * (2 * v - 1),
          grain(u, v * 0.7),
        ]);
        m.grid(4, 4, (u, v) => [
          s * 330,
          -304 + 58 + 38 * (2 * v - 1),
          56 * (2 * u - 1),
          0.4,
        ]);
        for (const at of [66, 236])
          block(
            m,
            [s * at, -304 + arc(0.5 + at / 660), 0],
            [22, 2 * thick(0.5 + at / 660) + 10, 122],
            0.97,
          );
      }
      // Loops that hold the bell.
      for (const s of [-1, 1])
        tube(
          m,
          [
            [s * 66, -252, 0, 14],
            [s * 58, -226, 0, 15],
            [s * 48, -206, 0, 16],
          ],
          0.95,
          8,
        );
    },
    { light: 0.32, rim: 0 },
  );
  const clapper = doll.part(
    (m) => {
      tube(
        m,
        [
          [0, -120, 0, 9],
          [0, 80, 0, 10],
          [0, 262, 0, 13],
        ],
        0.9,
        8,
      );
      ball(m, [0, 288, 0], 38, 0.92, 10, 18);
      tube(
        m,
        [
          [0, 316, 0, 16],
          [0, 340, 0, 14],
        ],
        0.9,
        8,
      );
    },
    { light: 0.5, rim: 0.2 },
  );
  // Each strike sends out a ring of squares.
  const rings = Array.from({ length: 4 }, () => ({
    age: 9,
    part: doll.part(
      (m) => {
        for (let i = 0; i < 44; i++) {
          const a = (tau * i) / 44;
          block(
            m,
            [Math.cos(a) * 100, Math.sin(a) * 100, 0],
            [5.4, 5.4, 5.4],
            0.9,
          );
        }
      },
      { light: 0, rim: 0 },
    ),
  }));
  const stars = flecks(
    Array.from({ length: 14 }, () =>
      doll.part(
        (m) =>
          slab(
            m,
            (u) => {
              const k = u * 10,
                i = Math.floor(k);
              const corner = (n: number) => {
                const r = n % 2 ? 17 : 42;
                const a = (tau * n) / 10 - tau / 4;
                return [r * Math.cos(a), r * Math.sin(a)] as const;
              };
              const [a, b] = [corner(i), corner(i + 1)];
              const t = k - i;
              return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
            },
            12,
            0.94,
            { sides: 20 },
          ),
        { light: 0.5, rim: 0 },
      ),
    ),
  );

  const nod = spring(26, 2.4);
  let swing = 0,
    speed = 0,
    tongue = 0,
    whip = 0,
    next = 0,
    quiet = 0;
  function strike(side: number, force: number) {
    if (quiet > 0) return;
    quiet = 0.2;
    if (force < 1.1) return;
    rings[next++ % rings.length]!.age = 0;
    for (let i = 0; i < Math.min(5, force * 1.6); i++)
      stars.emit(
        [side * between(210, 270), between(170, 260), between(40, 110)],
        [side * between(90, 330), between(-420, -150), between(-40, 120)],
        between(0.8, 1.35),
        between(0.55, 1.05),
        3,
      );
  }

  return doll.toy(
    (input) => {
      const { dt, time, x, y, vx, active } = input;
      // The pointer can shove the bell, and the clapper has to keep up.
      if (active && Math.hypot(x, y - 40) < 300)
        speed += reach(vx * 0.0036, 9) * dt * 5;
      const steps = Math.max(1, Math.ceil(dt / 0.004));
      quiet -= dt;
      for (let i = 0; i < steps; i++) {
        const step = dt / steps;
        speed += (-17 * Math.sin(swing) - 0.62 * speed) * step;
        swing += speed * step;
        if (Math.abs(swing) > 0.62) {
          swing = reach(swing, 0.62);
          speed *= -0.4;
        }
        whip += (-23 * Math.sin(tongue) - 0.3 * whip) * step;
        tongue += whip * step;
        const gap = tongue - swing;
        if (Math.abs(gap) > 0.3) {
          const side = Math.sign(gap);
          tongue = swing + 0.3 * side;
          strike(-side, Math.abs(whip - speed));
          whip = speed - (whip - speed) * 0.5;
        }
      }
      nod.to(active ? reach(input.y / 480) * -0.09 : 0, dt);
      const breeze = 0.028 * Math.sin(time * 1.5);
      const hang = place(
        [0, 16, 0],
        { roll: swing + breeze, pitch: nod.x },
        pivot,
      );
      metal.at = crack.at = hang;
      // The heavy beam rocks with the bell, only less.
      beam.at = place(
        [0, 16, 0],
        { roll: (swing + breeze) * 0.45, pitch: nod.x },
        pivot,
      );
      clapper.at = place(
        [0, 16, 0],
        { roll: tongue + breeze * 0.4, pitch: nod.x },
        pivot,
      );
      for (const ring of rings) {
        ring.age += dt;
        const t = ring.age / 1.15;
        ring.part.shown = t < 1;
        if (t < 1)
          ring.part.at = place([0, 60, -150], {
            size: 2.1 + 2 * ease(t) + 0.5 * t,
          });
        ring.part.ink = 1 - ease((t - 0.45) / 0.55);
      }
      stars.frame(dt, { gravity: 620, drag: 0.7 });
    },
    (x) => {
      // Knock it away from the side that was hit.
      speed += (x > 0 ? -1 : 1) * 3.5;
    },
  );
}
