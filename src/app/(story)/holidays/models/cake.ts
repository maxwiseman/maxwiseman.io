import { tau, type Mesh } from "../../lattice/mesh";
import {
  apply,
  ball,
  between,
  block,
  clampUp,
  ease,
  flecks,
  place,
  puppet,
  reach,
  seen,
  spring,
  still,
  tube,
  turned,
  within,
  type Matrix,
} from "../../lattice/kit";
import { spell } from "./dots";

type Tier = {
  r: number;
  top: number;
  bottom: number;
  drips: number;
  // The shortest and longest drip.
  run: [number, number];
};
const lower: Tier = { r: 272, top: 98, bottom: 330, drips: 15, run: [20, 62] };
const upper: Tier = { r: 176, top: -68, bottom: 98, drips: 10, run: [24, 84] };
const tall = 124, // of a candle
  wick = 14,
  blaze = 90;
// Spread out from side to side, with some closer to the front.
const spots = [
  [-128, 6],
  [-66, 72],
  [2, -34],
  [68, 80],
  [128, -4],
] as const;

// Chocolate poured over the top. Every drip stops somewhere different.
function frosting(m: Mesh, { r, top, drips, run }: Tier) {
  const [short, long] = run;
  const profile = (a: number) => {
    const t = (a / tau) * drips,
      i = Math.floor(t);
    const size = 0.35 + 0.65 * Math.abs(Math.sin(i * 2.4 + r));
    const end =
      top + short + (long - short) * size * Math.sin(Math.PI * (t - i)) ** 0.7;
    return [
      [0, top - 10],
      [r - 16, top - 10],
      [r + 2, top - 6],
      [r + 10, top + 5],
      [r + 11, end - 13],
      [r + 6, end - 3],
      [r - 2, end],
    ] as const;
  };
  m.grid(drips * 8, 6, (u, v) => {
    const a = tau * u;
    const [out, y] = profile(a)[Math.round(v * 6)]!;
    return [out * Math.sin(a), y, out * Math.cos(a), 0.86];
  });
}
// Piped around the bottom edge.
function pearls(m: Mesh, { r, bottom }: Tier, count: number) {
  for (let i = 0; i < count; i++) {
    const a = (tau * (i + 0.5)) / count;
    ball(
      m,
      [(r + 6) * Math.sin(a), bottom - 14, (r + 6) * Math.cos(a)],
      17,
      i % 2 ? 0.9 : 0.34,
      6,
      10,
    );
  }
}
// A flat mark that follows the curve of the cake.
function mark(
  m: Mesh,
  { r }: Tier,
  [x, y]: readonly [number, number],
  [w, h]: readonly [number, number],
  tilt: number,
  ink: number,
) {
  const c = Math.cos(tilt),
    s = Math.sin(tilt);
  m.grid(2, 1, (u, v) => {
    const a = (u - 0.5) * w,
      b = (v - 0.5) * h;
    const turn = (x + a * c - b * s) / r;
    return [
      (r + 5) * Math.sin(turn),
      y + b * c + a * s,
      (r + 5) * Math.cos(turn),
      ink,
    ];
  });
}
// Sheared sideways and squashed around the plate, like something soft.
const slump = (by: number, base: number, squash: number): Matrix => {
  const wide = 1 + squash * 0.5,
    high = 1 - squash;
  return [
    ...[wide, -by, 0, by * base],
    ...[0, high, 0, base * (1 - high)],
    ...[0, 0, wide, 0],
  ];
};

// My birthday cake. The candles lean away from the pointer and go out when
// it rushes past, but they’re trick candles. Blow them out three times and
// they’ve had enough.
export function cake() {
  const doll = puppet();
  const flat = { light: 0, rim: 0 };
  doll.part(
    (m) =>
      turned(m, [
        [330, 0, 0.2],
        [330, 338, 0.2],
        [326, 348, 0.92],
        [340, 352, 0.92],
        [346, 338, 0.7],
        [356, 96, 0.6],
        [368, 44, 0.6],
        [408, 40, 0.6],
        [424, 74, 0.7],
        [432, 168, 0.9],
        [444, 172, 0.9],
        [444, 0, 0.9],
      ]),
    { light: 0.3, rim: 0.2 },
  );
  const [bottom, top] = ([lower, upper] as const).map((tier, i) => {
    const sponge = doll.part(
      (m) =>
        turned(
          m,
          [
            [tier.top, tier.r, 0.15],
            [tier.bottom, tier.r, 0.15],
          ],
          [0, 0, 0],
          48,
        ),
      { light: 0.5, rim: 0.7 },
    );
    const icing = doll.part(
      (m) => {
        frosting(m, tier);
        pearls(m, tier, i ? 18 : 28);
      },
      { light: 0.45, rim: 0 },
    );
    const extras = doll.part((m) => {
      if (i) {
        // Sprinkles all the way around.
        for (let n = 0; n < 46; n++)
          mark(
            m,
            tier,
            [
              (n / 46) * tau * tier.r,
              tier.top + 74 + 24 * ((n * 7) % 3) + 8 * Math.sin(n * 5),
            ],
            [25, 11],
            Math.sin(n * 9.7) * 1.5,
            0.86,
          );
      } else {
        // Spaced so every dot looks the same width from the front, and covers
        // two squares each way on a large screen.
        const side = 21.7;
        const around = (x: number) => Math.asin(x / (tier.r + 5)) * tier.r;
        spell("MAX").forEach((row, j) =>
          [...row].forEach((bit, n) => {
            if (bit !== "#") return;
            const left = around((n - row.length / 2) * side),
              right = around((n + 1 - row.length / 2) * side);
            mark(
              m,
              tier,
              [(left + right) / 2, 238 + (j - 2) * side * 1.047],
              [right - left, side * 1.047],
              0,
              0.98,
            );
          }),
        );
      }
    }, flat);
    return [sponge, icing, extras];
  }) as [ReturnType<typeof doll.part>[], ReturnType<typeof doll.part>[]];

  const candles = spots.map(([x, z], i) => ({
    x,
    z,
    stick: doll.part(
      (m) => {
        tube(
          m,
          [
            [0, 0, 0, 15],
            [0, -tall / 2, 0, 15],
            [0, -tall, 0, 15],
          ],
          (u, c, s) =>
            Math.sin(u * 17 + Math.atan2(s, c) + i * 2) > 0 ? 0.9 : 0.1,
          14,
          26,
        );
        block(m, [0, -tall - wick / 2, 0], [7, wick, 7], 1);
      },
      { light: 0.25, rim: 0.35 },
    ),
    flame: doll.part(
      (m) =>
        m.lathe(
          12,
          (u, c, s) => {
            const r = 25 * Math.sin(Math.PI * u ** 0.62);
            const core = s > 0 && Math.abs(c) < 0.6 && u > 0.1 && u < 0.52;
            return [r * c, -blaze * u, r * s * 0.8, core ? 0.1 : 0.94];
          },
          16,
        ),
      flat,
    ),
    lit: true,
    heat: spring(190, 13, 1),
    bend: spring(110, 9),
    grow: spring(170, 11),
    smoke: 0,
    snuffAt: Infinity,
    lightAt: Infinity,
    flyAt: Infinity,
    drift: 0,
  }));
  type Candle = (typeof candles)[number];

  const smoke = flecks(
    Array.from({ length: 56 }, (_, i) =>
      doll.part((m) => block(m, [0, 0, 0], [22, 22, 22], 0.3 + 0.12 * (i % 4))),
    ),
  );
  const sparks = flecks(
    Array.from({ length: 40 }, (_, i) =>
      doll.part(
        (m) => block(m, [0, 0, 0], [15, 15, 15], i % 3 ? 0.92 : 0.4),
        flat,
      ),
    ),
  );

  const low = spring(130, 5),
    high = spring(170, 4.6),
    squash = spring(240, 9);
  let clock = 0,
    tries = 0,
    busy = 0,
    shake = 0,
    cakeTop: Matrix = still;

  const tip = ({ x, z }: Candle, up = tall + wick) =>
    apply(cakeTop, [x, upper.top - 8 - up, z]);
  function snuff(candle: Candle) {
    candle.lit = false;
    candle.smoke = 0.9;
    candle.snuffAt = Infinity;
  }
  function light(candle: Candle) {
    candle.lit = true;
    candle.lightAt = Infinity;
    candle.heat.v = 9;
    for (let i = 0; i < 6; i++)
      sparks.emit(
        tip(candle, tall + 30),
        [between(-190, 190), between(-230, 60), between(0, 160)],
        between(0.25, 0.5),
        between(0.6, 1.1),
      );
  }

  return doll.toy(
    ({ dt, time, x, y, vx, vy, active, view }) => {
      clock += dt;
      // Brush past the cake to set it wobbling.
      if (active && Math.abs(x) < 330 && y > -80 && y < 330)
        low.v += reach(vx * 0.0011, 1.3) * dt * 2.4;
      shake = clampUp(shake - dt);
      if (shake > 0 && dt) low.v += between(-26, 26) * dt;
      const before = low.v;
      low.to(0, dt);
      high.v -= (low.v - before) * 0.7;
      high.to(0, dt);
      squash.to(0, dt);
      const flop = reach(low.x, 0.16),
        press = reach(squash.x, 0.2);
      const plate = slump(flop, lower.bottom, press);
      cakeTop = within(
        plate,
        slump(reach(high.x, 0.2), upper.bottom, press * 0.8),
      );
      for (const part of bottom) part.at = plate;
      for (const part of top) part.at = cakeTop;

      candles.forEach((candle, i) => {
        const { stick, flame, heat, bend, grow, x: cx, z: cz } = candle;
        if (clock > candle.snuffAt) snuff(candle);
        if (clock > candle.lightAt) light(candle);

        const [sx, sy] = seen(tip(candle, tall + 45), view);
        const away = Math.hypot(sx - x, sy - y);
        const near = active ? clampUp(1 - away / 210) : 0;
        if (candle.lit && near && away < 74 && Math.hypot(vx, vy) > 1500) {
          bend.v += reach(vx / 200, 12);
          snuff(candle);
          candle.lightAt = clock + between(1.5, 2.7);
        }
        // Flames lean away from the pointer, and follow the air behind it.
        bend.to(
          near * (reach((sx - x) / 70) * 0.7 + reach(vx / 800, 1.4)) +
            0.12 * Math.sin(time * 1.9 + i * 1.7) -
            reach(low.v * 0.3, 0.8),
          dt,
        );
        const flicker =
          1 +
          0.09 * Math.sin(time * 11 + i * 2.3) +
          0.06 * Math.sin(time * 23 + i);
        const s = clock - candle.flyAt;
        const flying = s > 0;
        // Each one leaves with a kick.
        if (flying && s <= dt) {
          squash.v += 1.1;
          for (let n = 0; n < 5; n++)
            smoke.emit(
              apply(cakeTop, [cx, upper.top - 14, cz]),
              [between(-170, 170), between(-50, 10), between(0, 90)],
              between(0.5, 0.9),
              between(0.7, 1.3),
              2,
            );
        }
        const rise = flying ? 40 * s + 470 * s * s : 0;
        const far = 1 - ease((rise - 170) / 230);
        const gone = flying && far <= 0;
        if (gone) {
          // Another one was under the frosting all along.
          candle.flyAt = Infinity;
          grow.x = tall + wick + 6;
          grow.v = 0;
          candle.lightAt = clock + 1.25 + 0.16 * i;
        }
        const sunk = candle.lightAt - clock > 0.85 && grow.x > 60;
        if (!sunk) grow.to(0, dt);
        const base = within(
          cakeTop,
          place(
            [
              cx + candle.drift * rise,
              upper.top - 8 - rise + Math.max(-14, grow.x),
              cz,
            ],
            { roll: candle.drift * ease(s * 2), size: flying ? far : 1 },
          ),
        );
        stick.at = base;
        stick.shown = !gone;
        const hot = clampUp(heat.to(candle.lit ? 1 : 0, dt));
        flame.shown = flying ? !gone : hot > 0.03;
        flame.at = within(
          base,
          flying
            ? // Upside down, with the pale side turned away.
              place([0, 4, 0], {
                pitch: Math.PI,
                size: [1.15, 1.3 * flicker * ease(s / 0.1), 1.15],
              })
            : place([0, -tall - wick + 5, 0], {
                size: [
                  Math.min(1, hot * 1.3),
                  hot * flicker * (1 - 0.18 * reach(Math.abs(bend.x), 1.4)),
                  Math.min(1, hot * 1.3),
                ],
              }),
        );
        const blown = flying ? 0 : reach(bend.x, 1.8);
        flame.warp = (at) => {
          const h = -at[1]! / blaze;
          at[0]! += blown * 46 * h * h;
        };

        // A curl of smoke from the wick, then a trail behind a rocket.
        candle.smoke = clampUp(candle.smoke - dt);
        if (dt && candle.smoke && Math.random() < dt * 9)
          smoke.emit(
            tip(candle, tall + 26),
            [between(-14, 14), between(-95, -60), between(-8, 8)],
            between(0.8, 1.5),
            between(0.5, 1),
            2,
          );
        if (dt && flying && !gone && Math.random() < dt * 48)
          smoke.emit(
            apply(base, [0, 50, 0]),
            [between(-50, 50), between(30, 120), between(-10, 60)],
            between(0.5, 1),
            between(0.6, 1.2),
            2,
          );
      });
      smoke.frame(dt, { gravity: -16, drag: 0.7, sway: 9 });
      sparks.frame(dt, { gravity: 700, drag: 1 });
    },
    (x) => {
      if (clock < busy) return;
      // The breath comes from whichever side was clicked.
      const way = x > 60 ? -1 : 1;
      low.v += way * 0.85;
      squash.v += 1.5;
      const lit = candles.filter((candle) => candle.lit);
      if (!lit.length) return;
      tries++;
      const enough = tries % 3 === 0;
      candles.forEach((candle, i) => {
        const order = way > 0 ? i : candles.length - 1 - i;
        candle.bend.v += way * 15;
        if (candle.lit) candle.snuffAt = clock + 0.06 + 0.05 * order;
        candle.lightAt = enough ? Infinity : clock + between(1.5, 2.4);
        if (!enough) return;
        candle.flyAt = clock + 1.5 + 0.17 * ((order * 3) % 5);
        candle.drift = candle.x * 0.0021 + between(-0.05, 0.05);
      });
      busy = clock + (enough ? 5.2 : 0.7);
      if (enough) shake = 2.4;
    },
  );
}
