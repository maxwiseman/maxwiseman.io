import { tau, type Mesh } from "../../lattice/mesh";
import {
  apply,
  ball,
  between,
  blink,
  ease,
  features,
  flecks,
  gaze,
  place,
  puppet,
  reach,
  spring,
  swell,
  tube,
  within,
  type Part,
} from "../../lattice/kit";

// A feather grows up from its root and carries bands toward the tip.
function feather(m: Mesh, length: number, width: number, bands: number[]) {
  const side = (u: number) =>
    width *
    Math.sin(Math.PI * Math.min(1, u * 0.86 + 0.1)) ** 0.7 *
    (0.32 + 0.68 * u);
  for (const z of [-5, 5])
    m.grid(6, 26, (u, v) => {
      const x = side(v) * (2 * u - 1);
      const round =
        v > 0.84 ? 1 - ((v - 0.84) / 0.16) ** 2 * (2 * u - 1) ** 2 * 0.5 : 1;
      const y = -length * v * round;
      const spine = Math.abs(u - 0.5) < 0.1 && v < 0.8;
      const band =
        bands[Math.min(bands.length - 1, Math.floor(v * bands.length))]!;
      return [
        x,
        y,
        z + 12 * (1 - (2 * u - 1) ** 2) * Math.sign(z),
        spine ? 0.95 : band,
      ];
    });
}
const pattern = [
  0.7, 0.7, 0.7, 0.7, 0.62, 0.62, 0.56, 0.94, 0.94, 0.16, 0.9, 0.62, 0.1,
];

export function turkey() {
  const doll = puppet();
  const count = 11;
  const fan = Array.from({ length: count }, (_, i) =>
    doll.part((m) => feather(m, i % 2 ? 402 : 428, 66, pattern), {
      light: 0.24,
      rim: 0,
    }),
  );
  const back = Array.from({ length: 7 }, () =>
    doll.part(
      (m) => feather(m, 262, 52, [0.86, 0.86, 0.84, 0.8, 0.94, 0.2, 0.9]),
      {
        light: 0.24,
        rim: 0,
      },
    ),
  );
  const plumage = (base: number) => (u: number, c: number, s: number) => {
    // Overlapping scales, one row after another.
    const row = u * 11,
      around = (Math.atan2(s, c) / tau) * 22 + (Math.floor(row) % 2) / 2;
    const scale = Math.hypot((((around % 1) + 1) % 1) - 0.5, (row % 1) - 0.2);
    return base + (scale > 0.46 ? 0.26 : -0.06);
  };
  const body = doll.part(
    (m) => ball(m, [0, 0, 0], [176, 184, 172], plumage(0.58), 24, 52),
    { light: 0.62, rim: 0.35 },
  );
  const wings = [-1, 1].map((side) =>
    doll.part(
      (m) => {
        ball(m, [side * 172, 34, 24], [38, 116, 92], plumage(0.72), 14, 28);
        for (let i = 0; i < 4; i++)
          tube(
            m,
            [
              [side * 182, 40 + i * 12, 50 - i * 34, 18],
              [side * 196, 116 + i * 4, 40 - i * 40, 20],
              [side * 190, 168 - i * 6, 22 - i * 42, 8],
            ],
            (u) => (u > 0.7 ? 0.2 : 0.86),
            8,
            8,
          );
      },
      { light: 0.5, rim: 0.3 },
    ),
  );
  const legs = [-1, 1].map((side) =>
    doll.part(
      (m) => {
        tube(
          m,
          [
            [side * 70, 150, 20, 34],
            [side * 74, 190, 20, 20],
            [side * 74, 226, 20, 13],
          ],
          0.7,
          10,
        );
        tube(
          m,
          [
            [side * 74, 216, 20, 12],
            [side * 76, 262, 22, 11],
            [side * 76, 300, 22, 12],
          ],
          0.94,
          8,
        );
        for (const a of [-0.55, 0, 0.55])
          tube(
            m,
            [
              [side * 76, 304, 18, 13],
              [side * 76 + Math.sin(a) * 40, 306, 22 + Math.cos(a) * 42, 12],
              [side * 76 + Math.sin(a) * 76, 312, 22 + Math.cos(a) * 80, 6],
            ],
            0.94,
            8,
            6,
          );
      },
      { light: 0.3, rim: 0 },
    ),
  );
  const neck = doll.part(
    (m) =>
      tube(
        m,
        [
          [0, 40, 96, 96],
          [0, -56, 116, 70],
          [0, -128, 118, 48],
          [0, -196, 124, 44],
        ],
        (u, c, s) =>
          0.7 + 0.16 * Math.sin(u * 30 + Math.sin(Math.atan2(s, c) * 6)),
        24,
        22,
      ),
    { light: 0.4, rim: 0.3 },
  );
  const head = doll.part((m) => ball(m, [0, 0, 0], [76, 70, 74], 0.2, 14, 26), {
    light: 0.9,
    rim: 0.85,
  });
  const eyes = [-1, 1].map((side) =>
    doll.part((m) => ball(m, [side * 36, -14, 62], [16, 21, 12], 1, 8, 12), {
      light: 0,
      rim: 0,
    }),
  );
  const glints = [-1, 1].map((side) =>
    doll.part((m) => ball(m, [side * 36 - 5, -21, 74], [7, 8, 5], 1, 6, 8), {
      light: 0,
      rim: 0,
    }),
  );
  const beak = [-1, 1].map((half) =>
    doll.part(
      (m) =>
        m.lathe(
          6,
          (u, c, s) => [
            32 * (1 - u) * c,
            18 + 12 * u + half * Math.abs(19 * (1 - u) * s),
            62 + 66 * u,
            0.88,
          ],
          14,
        ),
      { light: 0.35, rim: 0 },
    ),
  );
  // The snood hangs over the beak and the wattle swings below it.
  const wattle = doll.part(
    (m) => {
      tube(
        m,
        [
          [8, -14, 74, 9],
          [22, 6, 100, 11],
          [30, 44, 100, 13],
          [30, 78, 92, 7],
        ],
        0.97,
        8,
      );
      tube(
        m,
        [
          [0, 40, 58, 14],
          [0, 78, 62, 22],
          [0, 116, 56, 17],
          [0, 134, 52, 6],
        ],
        0.97,
        10,
      );
    },
    { light: 0.3, rim: 0 },
  );
  const loose = flecks(
    Array.from({ length: 12 }, () =>
      doll.part((m) => feather(m, 118, 24, [0.8, 0.8, 0.94, 0.16, 0.9]), {
        light: 0.3,
        rim: 0,
      }),
    ),
  );

  const complexion = features([head], eyes, glints);
  const look = gaze(110, 15);
  const spread = spring(80, 8, 0.62),
    squash = spring(230, 12, 1),
    dangle = spring(60, 4),
    x = spring(20, 6);
  let since = 99,
    height = 0,
    speed = 0,
    shed = 0;

  return doll.toy(
    (input) => {
      const { dt, time, active } = input;
      since += dt;
      complexion(input.dark, 3.6);
      // The neck and beak keep their contrast with the face.
      neck.ink = input.dark ? 0.5 : 1;
      for (const part of beak) part.ink = input.dark ? 0.3 : 1;
      wattle.ink = input.dark ? 0.42 : 1;
      for (const part of [...fan, ...back]) part.ink = input.dark ? 0.68 : 1;
      look.follow(input, [0, -210]);
      const gap = active ? Math.hypot(input.x, input.y + 60) : 999;
      const close = 1 - ease((gap - 150) / 330);
      const gobble = swell(since, 0.02, 0.1, 1.1, 1.5);
      // It shows off for company.
      spread.to(gobble > 0.1 ? 1.12 : 0.66 + 0.34 * close, dt);
      speed += 1900 * dt;
      height = Math.min(0, height + speed * dt);
      if (height === 0) {
        if (speed > 300) squash.v = -speed * 0.006;
        speed = 0;
        // Two little hops while it gobbles.
        if (since > 0.4 && since < 0.75 && dt) speed = -430;
      }
      squash.to(1, dt);
      x.to(active ? reach(input.x / 480) * 26 : 0, dt);
      const strut = Math.sin(time * 1.9);
      const sway = 0.025 * strut + reach(x.v * 0.002, 0.14);
      const k = squash.x * (1 + 0.008 * Math.sin(time * 3.1));
      const whole = place(
        [x.x, height + 8, 0],
        { roll: sway, yaw: 0.2 * look.x.x, size: [2 - k, k, 2 - k] },
        [0, 312, 0],
      );
      body.at = whole;
      const shiver = gobble * 0.035 * Math.sin(since * 70);
      const open = (
        list: Part[],
        reachOut: number,
        y: number,
        z: number,
        tilt: number,
      ) =>
        list.forEach((part, i) => {
          const t = (2 * i) / (list.length - 1) - 1;
          const flutter = 0.014 * Math.sin(time * 2.4 + i * 0.9);
          part.at = within(
            whole,
            place([0, y, z - 7 * Math.abs(t) - (i % 2) * 9], {
              roll:
                t * reachOut * spread.x + flutter + shiver * (i % 2 ? 1 : -1),
              pitch: tilt,
              size: 0.9 + 0.1 * Math.min(1, spread.x),
            }),
          );
        });
      open(fan, 1.62, 34, -118, 0.16);
      open(back, 1.36, 20, -82, 0.1);
      const flap = gobble * (0.55 + 0.55 * Math.sin(since * 44));
      wings.forEach((wing, i) => {
        const side = i ? 1 : -1;
        wing.at = within(
          whole,
          place(
            [0, 0, 0],
            { roll: -side * (0.05 + 0.03 * strut + flap), yaw: side * 0.12 },
            [side * 150, -50, 20],
          ),
        );
      });
      legs.forEach((leg, i) => {
        // Shift from foot to foot, and tuck both when off the ground.
        const lift = Math.max(0, (i ? 1 : -1) * strut) * 5;
        const tuck = Math.min(1, -height / 60);
        leg.at = place(
          [x.x, height * 0.8 + 8 - lift, 0],
          { pitch: 0.35 * tuck },
          [0, 150, 0],
        );
      });
      // Birds keep their heads still, then snap to the next spot.
      const peck = gobble * 13 * Math.sin(since * 38);
      const crane = within(
        whole,
        place(
          [0, 0, 0],
          { roll: 0.16 * look.x.x, pitch: 0.06 * look.y.x + peck * 0.006 },
          [0, 20, 90],
        ),
      );
      neck.at = crane;
      const [hx, hy, hz] = apply(crane, [0, -212, 128]);
      const face = place([hx, hy + peck * 0.4, hz + Math.abs(peck) * 0.5], {
        yaw: 0.92 * look.x.x,
        pitch: -0.42 * look.y.x + peck * 0.012,
        roll: sway + 0.1 * Math.sin(time * 0.7) + shiver * 2,
        size: 1.22,
      });
      head.at = face;
      const lids = blink(time, 3.1);
      eyes.forEach((eye) => {
        eye.at = within(
          face,
          place(
            [0, 0, 0],
            { size: [1, lids * (1 + 0.25 * gobble), 1] },
            [0, -14, 0],
          ),
        );
      });
      glints.forEach((glint) => {
        glint.at = face;
        glint.shown = lids > 0.7;
      });
      const mouth = gobble * (0.5 + 0.5 * Math.sin(since * 38));
      beak.forEach((part, i) => {
        part.at = within(
          face,
          place([0, 0, 0], { pitch: (i ? -0.5 : 0.22) * mouth }, [0, 18, 62]),
        );
      });
      dangle.to(
        reach(
          -look.x.v * 0.13 - x.v * 0.004 + gobble * 0.7 * Math.sin(since * 31),
          0.8,
        ),
        dt,
      );
      wattle.at = within(
        face,
        place([0, 0, 0], { roll: dangle.x }, [0, 8, 70]),
      );

      if (since < 0.9 && dt) {
        shed -= dt;
        if (shed < 0) {
          shed = 0.09;
          const side = Math.random() < 0.5 ? -1 : 1;
          loose.emit(
            [side * between(120, 260), between(-190, 40), between(60, 170)],
            [side * between(60, 260), between(-330, -120), between(20, 120)],
            between(1.6, 2.5),
            between(0.7, 1.1),
            2.4,
          );
        }
      }
      loose.frame(dt, { gravity: 250, drag: 1.7, sway: 26 });
    },
    () => {
      if (since < 1.2) return;
      since = 0;
      speed = -620;
      height = -1;
    },
  );
}
