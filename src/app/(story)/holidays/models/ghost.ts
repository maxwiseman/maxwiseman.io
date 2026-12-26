import { tau } from "../../lattice/mesh";
import {
  apply,
  ball,
  between,
  blink,
  ease,
  gaze,
  mix,
  place,
  puppet,
  reach,
  spring,
  swell,
  tube,
  within,
  type V3,
} from "../../lattice/kit";

const sides = 78,
  rows = 34,
  folds = 6;
// The sheet drapes over a dome, then flares toward the hem.
function drape(v: number) {
  const t = Math.max(0, (v - 0.36) / 0.64);
  const a = (Math.min(1, v / 0.36) * Math.PI) / 2;
  return {
    y: t ? -178 + 478 * t : -366 + 188 * (1 - Math.cos(a)),
    r: 196 * Math.sin(a) + 58 * t ** 1.6,
    t,
  };
}
// Put something on the sheet, facing out.
function onSheet(angle: number, y: number, size: V3) {
  const r = y < -178 ? Math.sqrt(1 - ((y + 178) / 188) ** 2) * 196 : 200;
  return place([Math.sin(angle) * (r - 3), y, Math.cos(angle) * (r - 3)], {
    yaw: angle,
    pitch: y < -178 ? -0.3 : 0,
    size,
  });
}

export function ghost() {
  const doll = puppet();
  const sheet = doll.part(
    (m) =>
      m.grid(sides, rows, (u, v) => {
        const { y, r, t } = drape(v);
        const a = tau * u;
        const fold = Math.cos(folds * a) * t ** 1.3;
        const k = r * (1 + 0.1 * fold);
        return [
          k * Math.sin(a),
          y + 34 * fold * t ** 2,
          k * Math.cos(a),
          0.5 - 0.14 * fold,
        ];
      }),
    { light: 0.42, rim: 0.5 },
  );
  const eyes = [-1, 1].map(() =>
    doll.part((m) => ball(m, [0, 0, 0], 1, 1), { light: 0, rim: 0 }),
  );
  const glints = [-1, 1].map(() =>
    doll.part((m) => ball(m, [0, 0, 0], 1, 1, 6, 8), { light: 0, rim: 0 }),
  );
  const mouth = doll.part((m) => ball(m, [0, 0, 0], 1, 1), {
    light: 0,
    rim: 0,
  });
  const arms = [-1, 1].map((side) =>
    doll.part(
      (m) =>
        tube(
          m,
          [
            [side * 160, -80, 30, 62],
            [side * 226, -62, 62, 55],
            [side * 280, -30, 92, 42],
            [side * 306, -8, 104, 18],
          ],
          0.5,
          16,
        ),
      { light: 0.42, rim: 0.5 },
    ),
  );
  // Trick-or-treating, naturally.
  const pail = doll.part(
    (m) => {
      m.lathe(
        14,
        (u, c, s) => {
          const r = Math.sin(Math.PI * u);
          const a = Math.atan2(s, c);
          const rib = Math.abs(Math.cos(a * 5)) ** 0.6;
          const k = r * (82 + 12 * rib);
          return [
            k * c,
            96 - 70 * Math.cos(Math.PI * u),
            k * s,
            0.52 + 0.24 * rib,
          ];
        },
        50,
      );
      tube(
        m,
        [
          [-74, 62, 0, 6],
          [-52, 8, 0, 6],
          [0, -10, 0, 6],
          [52, 8, 0, 6],
          [74, 62, 0, 6],
        ],
        0.95,
        6,
      );
    },
    { light: 0.3, rim: 0.3 },
  );

  const face = doll.part(
    (m) => {
      const cut = (corners: [number, number][]) =>
        m.grid(corners.length - 1, 1, (u, v) => {
          const [x, y] = corners[Math.round(u * (corners.length - 1))]!;
          const [cx, cy] = corners[0]!;
          const px = cx + (x - cx) * v,
            py = cy + (y - cy) * v;
          return [px, py, Math.sqrt(Math.max(0, 104 ** 2 - px * px)) + 2, 0];
        });
      for (const x of [-32, 32])
        cut([
          [x, 64],
          [x - 19, 92],
          [x + 19, 92],
        ]);
      cut([
        [0, 134],
        [-54, 104],
        [-26, 114],
        [-12, 106],
        [0, 115],
        [12, 106],
        [26, 114],
        [54, 104],
      ]);
    },
    { light: 0, rim: 0 },
  );

  const look = gaze();
  const x = spring(16, 5),
    y = spring(16, 5),
    lean = spring(40, 7),
    size = spring(260, 17, 1),
    shout = spring(300, 22),
    lift = spring(90, 12),
    swing = spring(50, 3.4);
  let since = 99,
    turns = 0,
    trick = 0;

  return doll.toy(
    ({ dt, time, dark, ...input }) => {
      since += dt;
      look.follow({ dt, time, dark, ...input }, [0, -150]);
      const gone = trick === 1;
      const boo = gone ? 0 : swell(since, 0.2, 0.26, 0.95, 1.3);
      const crouch = swell(since, 0, 0.12, 0.2, 0.28);
      size.to(1 - 0.2 * crouch + 0.24 * boo, dt);
      shout.to(Math.max(boo, gone ? swell(since, 0, 0.1, 0.4, 0.6) : 0), dt);
      lift.to(boo ? 1 : 0.14 + 0.06 * Math.sin(time * 1.7), dt);
      // It drifts toward the pointer and leans into the move.
      x.to(input.active ? reach(input.x / 480) * 58 : 0, dt);
      y.to(input.active ? reach(input.y / 480) * 34 : 0, dt);
      lean.to(reach(-x.v * 0.0022, 0.4), dt);
      const shake = boo * Math.sin(since * 74) * 9;
      const spin = gone ? tau * ease(since / 0.62) : 0;
      // Fading out leaves the eyes for last.
      const fade = gone ? swell(since, 0.3, 0.75, 2.2, 2.6) : 0;
      const body = place(
        [x.x + shake, y.x + 16 * Math.sin(time * 1.35) + 26, 70 * boo],
        {
          yaw: 0.42 * look.x.x + spin,
          pitch: -0.12 * look.y.x + 0.2 * boo,
          roll: lean.x + 0.035 * Math.sin(time * 0.9),
          size: size.x,
        },
        [0, -120, 0],
      );
      sheet.at = body;
      sheet.ink = (dark ? 1.42 : 1.04) * (1 - fade);
      const flow = lean.x * 420,
        rush = lean.v * 16;
      sheet.warp = (at, i) => {
        const v = Math.floor(i / (sides + 1)) / rows;
        const t = Math.max(0, (v - 0.36) / 0.64);
        if (!t) return;
        const a = (tau * (i % (sides + 1))) / sides;
        const wave = Math.sin(3 * a + time * 2.9 - t * 4.2) * t * t;
        const k = 1 + 0.055 * wave + 0.16 * boo * t * t;
        at[0] = at[0]! * k + (flow + rush) * t * t;
        at[2]! *= k;
        at[1]! += 17 * Math.sin(2 * a - time * 3.3) * t ** 3;
      };
      const open = blink(time) * (1 - 0.75 * crouch);
      const wide = 1 + 0.35 * shout.x;
      const inkOfEyes = dark ? 0 : 0.97;
      eyes.forEach((eye, i) => {
        const side = i ? 1 : -1;
        const at = side * 0.33 + look.x.x * 0.24,
          h = -196 + look.y.x * 26;
        // In light mode the eyes stay behind after the sheet has gone.
        const alone = fade > 0.4 && since > 1.2 ? blink(since, 0.55) : open;
        eye.at = within(
          body,
          onSheet(at, h, [25 * wide, 44 * wide * alone, 15]),
        );
        eye.ink = dark ? fade * 0.97 : inkOfEyes;
        const glint = glints[i]!;
        glint.at = within(
          eye.at,
          place([-0.3, -0.42, 0.95], { size: [0.4, 0.27 / alone, 0.4] }),
        );
        glint.ink = dark && fade < 0.5 ? 0.9 : 0;
        glint.shown = alone > 0.6;
      });
      mouth.at = within(
        body,
        onSheet(look.x.x * 0.24, -104 + look.y.x * 22 + 26 * shout.x, [
          mix(17, 58, shout.x),
          mix(20, 78, shout.x),
          14,
        ]),
      );
      mouth.ink = inkOfEyes * (1 - fade);
      arms.forEach((arm, i) => {
        const side = i ? 1 : -1;
        const flap = 0.09 * Math.sin(time * 2.1 + i * 2);
        arm.at = within(
          body,
          place([0, 0, 0], { roll: -side * (lift.x * 0.95 + flap) }, [
            side * 160,
            -70,
            30,
          ]),
        );
        arm.ink = sheet.ink;
      });
      // The pail hangs from one hand and swings behind every move.
      const hand = apply(arms[1]!.at, [292, -20, 100]);
      swing.to(reach(-x.v * 0.004 - lift.v * 0.12, 0.9), dt);
      pail.at = place(hand, {
        roll: swing.x + 0.1 * Math.sin(time * 1.35 + 1),
        yaw: 0.2,
        size: 0.86 * (1 - fade),
      });
      face.at = pail.at;
      if (since > 3) trick = 0;
    },
    () => {
      if (since < 1.3 || (trick && since < 2.7)) return;
      turns++;
      trick = turns % 3 === 0 ? 1 : 0;
      since = 0;
      swing.v += between(-3, 3);
    },
  );
}
