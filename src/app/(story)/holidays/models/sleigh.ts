import { spline, tau, type Mesh } from "../../lattice/mesh";
import {
  ball,
  between,
  blink,
  block,
  ease,
  features,
  flecks,
  gaze,
  place,
  puppet,
  reach,
  spring,
  tube,
  within,
  type Matrix,
  type V3,
} from "../../lattice/kit";

// The hull from the tip of the dash, under the seat, to the top of the back.
const hull = [
  [-392, -62],
  [-404, 26],
  [-352, 122],
  [-230, 168],
  [-40, 180],
  [130, 170],
  [246, 122],
  [306, 14],
  [342, -122],
  [394, -226],
];
const rail = [
  [-392, -62],
  [-334, -88],
  [-262, -26],
  [-180, 46],
  [-60, 70],
  [70, 46],
  [158, -36],
  [222, -146],
  [300, -226],
  [394, -226],
];
const half = 142;

function carriage(m: Mesh) {
  m.grid(46, 6, (u, v) => {
    const [x, y] = spline(hull, u) as [number, number];
    return [x, y, half * (2 * v - 1), 0.72];
  });
  for (const side of [-1, 1])
    for (const inner of [0, 12])
      m.grid(46, 14, (u, v) => {
        const a = spline(rail, u),
          b = spline(hull, u);
        const bulge = 20 * Math.sin(Math.PI * v) * Math.sin(Math.PI * u);
        // One pale line follows the curve of the body.
        const trim = Math.abs(v - 0.24) < 0.06 && u > 0.09 && u < 0.92;
        return [
          a[0]! + (b[0]! - a[0]!) * v,
          a[1]! + (b[1]! - a[1]!) * v,
          side * (half - inner + (inner ? 0 : bulge)),
          inner ? 0.5 : trim ? 0.12 : 0.68,
        ];
      });
  for (const side of [-1, 1]) {
    const z = side * half;
    tube(
      m,
      [
        [-452, -52, z, 7],
        [-478, -86, z, 9],
        [-452, -124, z, 10],
        [-406, -108, z, 11],
        ...rail.map(
          ([x, y]) => [x!, y!, z, 11] as [number, number, number, number],
        ),
        [440, -254, z, 10],
        [470, -222, z, 9],
        [448, -190, z, 7],
      ],
      0.95,
      8,
    );
  }
  // Rolled edges across the front and back.
  for (const [x, y] of [
    [-392, -62],
    [394, -226],
  ] as const)
    tube(
      m,
      [
        [x, y, -half, 11],
        [x, y, 0, 11],
        [x, y, half, 11],
      ],
      0.9,
      8,
    );
}
function runners(m: Mesh) {
  for (const side of [-1, 1]) {
    const z = side * 116;
    tube(
      m,
      [
        [418, 252, z, 7],
        [340, 288, z, 11],
        [150, 294, z, 11],
        [-100, 294, z, 11],
        [-300, 292, z, 11],
        [-440, 262, z, 11],
        [-506, 180, z, 10],
        [-474, 104, z, 9],
        [-418, 118, z, 8],
        [-424, 166, z, 6],
      ],
      0.92,
      8,
    );
    for (const [top, y, foot] of [
      [-240, 160, -262],
      [-40, 176, -50],
      [170, 154, 184],
    ] as const)
      tube(
        m,
        [
          [top, y, z, 10],
          [(top + foot) / 2, 225, z, 7],
          [foot, 292, z, 10],
        ],
        0.85,
        7,
      );
  }
}
type Wrap = { at: V3; box: V3; ink: number; bow: number; yaw: number };
const presents: Wrap[] = [
  { at: [188, -92, -8], box: [178, 236, 196], ink: 0.24, bow: 0.95, yaw: 0.14 },
  { at: [22, -40, 48], box: [160, 240, 132], ink: 0.8, bow: 0.06, yaw: -0.12 },
  { at: [10, -50, -82], box: [142, 266, 116], ink: 0.62, bow: 0.08, yaw: 0.1 },
  { at: [44, -214, 30], box: [116, 108, 116], ink: 0.18, bow: 0.92, yaw: 0.45 },
  {
    at: [190, -266, -4],
    box: [132, 108, 132],
    ink: 0.8,
    bow: 0.06,
    yaw: -0.35,
  },
];
function gift(m: Mesh, { box, ink, bow }: Wrap) {
  const [w, h, d] = box;
  block(m, [0, 0, 0], box, ink);
  const band = 24;
  block(m, [0, 0, 0], [band, h + 5, d + 5], bow);
  block(m, [0, 0, 0], [w + 5, h + 5, band], bow);
  for (const side of [-1, 1])
    tube(
      m,
      [
        [0, -h / 2 - 2, 0, 5],
        [side * 26, -h / 2 - 32, 4, 9],
        [side * 48, -h / 2 - 26, 4, 10],
        [side * 34, -h / 2 - 4, 2, 7],
        [0, -h / 2 - 2, 0, 5],
      ],
      Math.max(0.7, bow),
      7,
    );
}

export function sleigh() {
  const doll = puppet();
  const body = doll.part(carriage, { light: 0.34, rim: 0 });
  const skis = doll.part(runners, { light: 0.2, rim: 0 });
  const gifts = presents.map((wrap) =>
    doll.part((m) => gift(m, wrap), { light: 0.55, rim: 0 }),
  );
  const cane = doll.part((m) =>
    tube(
      m,
      [
        [0, 130, 0, 17],
        [0, 0, 0, 17],
        [0, -110, 0, 17],
        [-18, -168, 0, 17],
        [-66, -176, 0, 17],
        [-88, -132, 0, 17],
      ],
      (u, c, s) => (Math.sin(u * 44 + Math.atan2(s, c)) > 0 ? 0.9 : 0.08),
      16,
      64,
    ),
  );
  // A teddy bear has claimed the front seat.
  const plush = (u: number, c: number, s: number) =>
    0.42 + 0.05 * Math.sin(u * 40) * Math.sin(Math.atan2(s, c) * 9);
  const soft = { light: 0.6, rim: 0.75 };
  const bear = doll.part((m) => {
    ball(m, [0, 78, 0], [70, 84, 66], plush);
    for (const side of [-1, 1])
      ball(m, [-40, 42, side * 66], [26, 44, 24], plush);
  }, soft);
  const head = doll.part((m) => {
    ball(m, [0, 0, 0], [86, 78, 86], plush, 14, 26);
    for (const side of [-1, 1]) {
      ball(m, [8, -66, side * 62], [18, 34, 34], 0.66);
      ball(m, [-10, -63, side * 62], [9, 19, 19], 0.12);
    }
  }, soft);
  const snout = doll.part(
    (m) => ball(m, [-70, 22, 0], [30, 29, 38], 0.1),
    soft,
  );
  const nose = doll.part((m) => ball(m, [-99, 9, 0], [10, 14, 19], 1), {
    light: 0,
    rim: 0,
  });
  const eyes = [-1, 1].map((side) =>
    doll.part((m) => ball(m, [-74, -20, side * 37], [12, 16, 14], 1, 8, 10), {
      light: 0,
      rim: 0,
    }),
  );
  const dust = flecks(
    Array.from({ length: 22 }, () =>
      doll.part((m) => block(m, [0, 0, 0], [22, 22, 22], 0.85)),
    ),
  );

  const complexion = features([bear, head], [...eyes, nose]);
  const look = gaze(50, 12);
  const x = spring(12, 4.4),
    y = spring(12, 4.4),
    dive = spring(30, 6);
  const hops = gifts.concat(cane, bear).map(() => spring(210, 9));
  let since = 99,
    trail = 0,
    before = 0;
  const trip = 2.1;
  // One loop, evaluated a moment late for everything that isn’t tied down.
  function flight(late: number): Matrix {
    const t = (since - late) / trip;
    const e = t <= 0 ? 0 : t >= 1 ? 1 : ease(t) * 0.75 + t * 0.25;
    const a = tau * e,
      far = Math.sin(Math.PI * e) ** 0.8;
    return place([-190 * Math.sin(a), 190 * (Math.cos(a) - 1) + 205 * far, 0], {
      roll: a,
      size: 1 - 0.44 * far,
    });
  }

  return doll.toy(
    (input) => {
      const { dt, time } = input;
      since += dt;
      complexion(input.dark, 1.5);
      snout.ink = input.dark ? 9 : 1;
      look.follow(input, [-160, -120]);
      x.to(input.active ? reach(input.x / 480) * 44 : 0, dt);
      y.to(input.active ? reach(input.y / 480) * 40 : 0, dt);
      dive.to(reach(-y.v * 0.0016 + look.y.x * -0.07, 0.3), dt);
      const bob = 13 * Math.sin(time * 1.5);
      const sway = place([x.x, y.x + bob, 0], {
        roll: dive.x + 0.03 * Math.sin(time * 1.5 + 1.1),
        yaw: 0.16 * look.x.x,
        pitch: 0.04 * Math.sin(time * 1.1),
      });
      body.at = skis.at = within(sway, flight(0));
      // Cargo feels each change in the sleigh’s height a little late.
      const rise = y.v + 19.5 * Math.cos(time * 1.5);
      const jolt = dt ? reach((rise - before) * 0.9, 90) : 0;
      before = rise;
      const lift = hops.map((hop, i) => {
        hop.v -= jolt * (1 + (i % 3) * 0.4);
        const at = hop.to(0, dt);
        // The floor of the sleigh is firm.
        if (at > 0) {
          hop.x = 0;
          hop.v *= -0.3;
        }
        return Math.min(0, at);
      });
      const cargo = (i: number, at: V3, turn: Parameters<typeof place>[1]) => {
        const late = 0.07 + 0.055 * i;
        const out =
          since < trip + 0.6
            ? Math.sin(
                Math.PI * Math.min(1, Math.max(0, (since - late) / trip)),
              )
            : 0;
        return within(
          within(sway, flight(late)),
          place([at[0], at[1] + lift[i]! - 90 * out, at[2]], turn),
        );
      };
      gifts.forEach((part, i) => {
        const { at, yaw } = presents[i]!;
        part.at = cargo(i, at, { yaw, roll: lift[i]! * 0.002 });
      });
      cane.at = cargo(5, [96, -112, -92], { roll: 0.2, yaw: 0.3 });
      const seat = cargo(6, [-176, -66, 14], {});
      bear.at = seat;
      head.at = within(
        seat,
        place([-6, -66, 0], {
          yaw: 0.86 + 0.42 * look.x.x,
          roll: 0.24 * -look.y.x + 0.05 * Math.sin(time * 1.5),
        }),
      );
      snout.at = nose.at = head.at;
      for (const eye of eyes)
        eye.at = within(
          head.at,
          place([0, 0, 0], { size: [1, blink(time, 4.1), 1] }, [0, -20, 0]),
        );
      // Stardust falls from the runners.
      trail -= dt;
      const flying = since < trip;
      if (dt && trail < 0) {
        trail = flying ? 0.04 : 0.24;
        const m = skis.at;
        const [a, b, c] = [390, 270, between(-110, 110)];
        dust.emit(
          [
            m[0]! * a + m[1]! * b + m[2]! * c + m[3]!,
            m[4]! * a + m[5]! * b + m[6]! * c + m[7]!,
            m[8]! * a + m[9]! * b + m[10]! * c + m[11]!,
          ],
          flying
            ? [between(-60, 60), between(-60, 60), between(-60, 60)]
            : [between(40, 120), between(-20, 50), between(-30, 30)],
          flying ? 0.9 : 1.2,
          between(0.6, 1.25),
        );
      }
      dust.frame(dt, { gravity: 46, drag: 1.2 });
    },
    () => {
      if (since > trip + 0.35) since = 0;
    },
  );
}
