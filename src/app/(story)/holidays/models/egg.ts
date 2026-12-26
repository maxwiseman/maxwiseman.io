import { tau } from "../../lattice/mesh";
import {
  ball,
  between,
  blink,
  features,
  gaze,
  place,
  puppet,
  reach,
  spring,
  still,
  swell,
  tube,
  within,
} from "../../lattice/kit";

const sides = 84;
const top = -352,
  bottom = 262;
// The crack runs all the way around in one zigzag.
const crack = (a: number) =>
  -62 + 40 * (Math.abs((((a / tau) * 9) % 1) * 2 - 1) - 0.5);
function girth(y: number) {
  const t = (y - top) / (bottom - top);
  // Fuller toward the base.
  return 252 * Math.sqrt(Math.max(0, 1 - (2 * t - 1) ** 2)) * (0.79 + 0.4 * t);
}
function decoration(a: number, y: number) {
  const wedge = (n: number) => Math.abs((((a / tau) * n) % 1) * 2 - 1);
  if (y < -262) return 0.82;
  if (y < -240) return 0.08;
  if (y < -150) {
    // Dots
    const u = ((((a / tau) * 11) % 1) - 0.5) * 118,
      v = y + 195;
    return Math.hypot(u, v) < 28 ? 0.94 : 0.24;
  }
  if (y < -128) return 0.9;
  if (y < 2) return y + 64 > 74 * (wedge(9) - 0.5) ? 0.8 : 0.17;
  if (y < 24) return 0.94;
  if (y < 122) {
    const u = ((((a / tau) * 8) % 1) - 0.5) * 2,
      v = (y - 73) / 49;
    return Math.abs(u) + Math.abs(v) < 0.72 ? 0.12 : 0.62;
  }
  if (y < 144) return 0.94;
  return y < 190 ? 0.16 : 0.74;
}

export function egg() {
  const doll = puppet();
  const shell = (upper: boolean) =>
    doll.part(
      (m) => {
        for (const inside of [false, true])
          m.grid(sides, 32, (u, v) => {
            const a = tau * u;
            const edge = crack(a);
            const y = upper
              ? top + (edge - top) * v
              : edge + (bottom - edge) * v;
            const r = girth(y) - (inside ? 9 : 0);
            return [
              r * Math.sin(a),
              y,
              r * Math.cos(a),
              inside ? 0.62 : decoration(a, y),
            ];
          });
      },
      { light: 0.34, rim: 0.4 },
    );
  const base = shell(false),
    cap = shell(true);
  const down = (u: number, c: number, s: number) =>
    0.3 + 0.07 * Math.sin(u * 34) * Math.sin(Math.atan2(s, c) * 11);
  const body = doll.part(
    (m) => ball(m, [0, 0, 0], [158, 146, 150], down, 14, 30),
    {
      light: 0.7,
      rim: 0.6,
    },
  );
  const head = doll.part(
    (m) => {
      ball(m, [0, 0, 0], [136, 122, 128], down, 14, 30);
      for (const [x, y, tilt] of [
        [-16, -138, -34],
        [6, -154, 4],
        [26, -136, 38],
      ] as const)
        tube(
          m,
          [
            [x * 0.4, -98, 0, 13],
            [x, y, 0, 10],
            [x + tilt * 0.6, y - 20, 0, 3],
          ],
          0.62,
          8,
        );
    },
    { light: 0.7, rim: 0.6 },
  );
  const eyes = [-1, 1].map((side) =>
    doll.part((m) => ball(m, [side * 57, -8, 110], [23, 32, 12], 1, 8, 12), {
      light: 0,
      rim: 0,
    }),
  );
  const glints = [-1, 1].map((side) =>
    doll.part((m) => ball(m, [side * 57 - 7, -19, 123], [9, 9, 6], 1, 6, 8), {
      light: 0,
      rim: 0,
    }),
  );
  // Upper and lower halves of the beak open around the same hinge.
  const beak = [-1, 1].map((half) =>
    doll.part(
      (m) =>
        m.lathe(
          6,
          (u, c, s) => [
            44 * (1 - u) * c,
            30 + half * Math.abs(24 * (1 - u) * s),
            112 + 58 * u,
            0.86,
          ],
          16,
        ),
      { light: 0.4, rim: 0 },
    ),
  );
  const wings = [-1, 1].map((side) =>
    doll.part((m) => ball(m, [side * 166, 6, 34], [24, 62, 54], 0.5, 10, 18), {
      light: 0.6,
      rim: 0.6,
    }),
  );
  // Loose straw, wound into a nest.
  const nest = doll.part(
    (m) => {
      for (const [i, [r, y, thick, ink]] of (
        [
          [214, 292, 30, 0.72],
          [250, 268, 28, 0.5],
          [222, 246, 24, 0.84],
          [272, 240, 22, 0.66],
          [240, 218, 20, 0.44],
          [262, 206, 13, 0.92],
        ] as const
      ).entries())
        m.grid(72, 8, (u, v) => {
          const a = tau * u,
            b = tau * v;
          const wind =
            13 * Math.sin(a * 5 + i * 2.1) + 6 * Math.sin(a * 11 + i);
          const k = r + wind + thick * Math.cos(b);
          return [
            k * Math.sin(a),
            y + 9 * Math.sin(a * 7 + i * 1.7) + thick * Math.sin(b),
            k * Math.cos(a),
            ink + 0.16 * Math.sin(a * 31 + b * 2 + i * 3),
          ];
        });
      for (let i = 0; i < 15; i++) {
        const a = tau * (i / 15) + 0.3 * Math.sin(i * 5);
        const r = 262,
          k = i % 2 ? 1 : -1;
        const [x, z] = [Math.sin(a), Math.cos(a)];
        tube(
          m,
          [
            [x * r - z * 34 * k, 250, z * r + x * 34 * k, 6],
            [x * (r + 22), 222, z * (r + 22), 6],
            [
              x * (r + 36) + z * 46 * k,
              186 + 9 * (i % 3),
              z * (r + 36) - x * 46 * k,
              4,
            ],
          ],
          0.86,
          5,
          6,
        );
      }
    },
    { light: 0.3, rim: 0 },
  );

  const complexion = features([body, head, ...wings], eyes, glints);
  const look = gaze(90, 15);
  const roll = spring(46, 1.5),
    pitch = spring(46, 1.5),
    rise = spring(150, 13),
    lid = spring(90, 10),
    hop = spring(180, 9),
    chirp = spring(400, 30);
  let open = false,
    since = 99,
    knock = 2.4;

  return doll.toy(
    (input) => {
      const { dt, time, x, y, vx, active } = input;
      since += dt;
      complexion(input.dark, 2.3);
      look.follow(input, [0, -210]);
      const close = active && Math.hypot(x, y + 40) < 310;
      // It rocks on its round base, and a brush of the pointer sets it off.
      if (close) roll.v += reach(vx * 0.004, 5) * dt * 9;
      knock -= dt;
      if (dt && knock < 0 && !open) {
        // Somebody is home.
        roll.v += between(0.5, 1.1) * (Math.random() < 0.5 ? -1 : 1);
        pitch.v += between(-0.5, 0.5);
        knock = close ? between(0.25, 0.7) : between(1.6, 3.6);
      }
      roll.to(0, dt);
      pitch.to(0, dt);
      if (open && since > 9) {
        open = false;
        since = 0;
      }
      const peep = open
        ? swell(since, 0.5, 0.56, 0.72, 0.84) +
          swell(since, 0.95, 1, 1.12, 1.24) +
          swell(time % 3.7, 3.1, 3.16, 3.3, 3.4)
        : 0;
      chirp.to(peep, dt);
      lid.to(open ? 1 : 0, dt);
      rise.to(open && since > 0.12 ? 1 : 0, dt);
      hop.to(0, dt);
      const lean = reach(roll.x, 0.3);
      const whole = place(
        [lean * 210, 0, reach(pitch.x, 0.3) * 200],
        { roll: lean, pitch: -reach(pitch.x, 0.3) },
        [0, bottom - 236, 0],
      );
      base.at = whole;
      // The top half tips back and rides on the chick’s head.
      const up = Math.max(0, rise.x);
      const bounce = Math.max(0, -hop.x);
      const tall = -166 * up - bounce;
      const chick = within(whole, place([0, tall + 118, -6]));
      const nod = 6 * Math.sin(time * 2.3) * up;
      body.at = within(
        chick,
        place([0, 0, 0], { size: [1, 1 + 0.02 * Math.sin(time * 3), 1] }),
      );
      const face = within(
        chick,
        place([0, -136 + nod, 14], {
          yaw: 0.62 * look.x.x * up,
          pitch: -0.34 * look.y.x * up - 0.1 * chirp.x,
          roll: 0.12 * Math.sin(time * 1.1) * up,
          size: 0.99,
        }),
      );
      head.at = face;
      const lids = blink(time, 2.9);
      eyes.forEach((eye) => {
        eye.at = within(
          face,
          place([0, 0, 0], { size: [1, lids, 1] }, [0, -10, 0]),
        );
      });
      glints.forEach((glint) => {
        glint.at = face;
        glint.shown = lids > 0.7;
      });
      beak.forEach((part, i) => {
        part.at = within(
          face,
          place(
            [0, 0, 0],
            { pitch: (i ? -0.46 : 0.3) * chirp.x },
            [0, 30, 112],
          ),
        );
      });
      wings.forEach((wing, i) => {
        const side = i ? 1 : -1;
        const flap =
          0.12 +
          (0.5 + 0.5 * Math.sin(time * 34)) *
            (open ? swell(since, 0.1, 0.2, 0.9, 1.2) : 0) *
            0.9 +
          Math.min(0.8, bounce * 0.02);
        wing.at = within(
          chick,
          place([0, 0, 0], { roll: -side * flap }, [side * 140, -30, 20]),
        );
      });
      const lidUp = Math.max(0, lid.x);
      cap.at = within(
        whole,
        place(
          [0, -190 * up - bounce * 1.15 - 6 * chirp.x + nod * up, -46 * lidUp],
          {
            pitch: 0.32 * lidUp - 0.3 * look.y.x * up,
            roll: 0.2 * lidUp + 0.1 * Math.sin(time * 1.1) * up,
            yaw: 0.5 * look.x.x * up,
            size: 1 - 0.18 * lidUp,
          },
          [0, -70, 0],
        ),
      );
      nest.at = still;
    },
    () => {
      if (!open) {
        open = true;
        since = 0;
        roll.v += between(-1.4, 1.4);
      } else if (since > 0.7) {
        // Hop on the first few taps, then hide.
        if (since < 6 && Math.random() < 0.62) {
          hop.v = -620;
          since = 0.45;
        } else {
          open = false;
          since = 0;
          knock = 1.4;
        }
      }
    },
  );
}
