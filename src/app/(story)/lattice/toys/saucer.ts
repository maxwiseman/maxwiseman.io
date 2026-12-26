import {
  ball,
  between,
  blink,
  block,
  ease,
  gaze,
  mix,
  place,
  puppet,
  reach,
  spring,
  swell,
  tube,
  turned,
  within,
  type V3,
} from "../kit";
import { tau } from "../mesh";

const four = ["101", "101", "111", "001", "001"],
  zero = ["111", "101", "101", "101", "111"];
const wide = 56, // one block of a digit
  tall = 54;
const ground = 352,
  hatch = 44; // below the middle of the saucer
const spots = [-272, 0, 272];
const lift = 1.5; // seconds to pull a digit aboard

type Digit = {
  // Where it stands, or undefined while it’s aboard.
  spot: number | undefined;
  state: "standing" | "rising" | "aboard" | "falling";
  age: number;
  y: number;
  v: number;
  twist: number;
  squash: ReturnType<typeof spring>;
};

// Something is taking the page number. Point to steer the saucer. Click a
// digit to beam it up, or a gap to put one back, not always the right one.
export function saucerToy() {
  const doll = puppet();
  const floor = doll.part(
    (m) => block(m, [0, ground + 7, 0], [900, 12, 150], 0.85),
    { light: 0.12, rim: 0 },
  );
  const numbers = [four, zero, four].map((rows) =>
    doll.part(
      (m) =>
        rows.forEach((row, j) =>
          [...row].forEach((bit, i) => {
            if (bit === "1")
              block(
                m,
                [(i - 1) * wide, (j - 4.5) * tall, 0],
                [wide, tall, 74],
                0.92,
                { x: 0.5, y: 0.36 },
              );
          }),
        ),
      { light: 0, rim: 0 },
    ),
  );
  const hull = doll.part(
    (m) =>
      turned(
        m,
        [
          [-46, 0, 0.4],
          [-46, 92, 0.4],
          [-34, 128, 0.55],
          [-8, 214, 0.62],
          [4, 226, 0.95],
          [14, 218, 0.95],
          [14, 218, 0.62],
          [32, 150, 0.62],
          [hatch, 84, 0.7],
          [hatch, 84, 0.95],
          [hatch, 0, 0.95],
        ],
        [0, 0, 0],
        56,
      ),
    { light: 0.55, rim: 0.2 },
  );
  // Whoever is driving looks where you point.
  const head = doll.part(
    (m) => ball(m, [0, 0, 0], [78, 84, 70], 0.26, 16, 28),
    { light: 0.3, rim: 1.5 },
  );
  const eyes = [-1, 1].map(() =>
    doll.part((m) => ball(m, [0, 0, 0], [17, 27, 8], 1, 10, 14), {
      light: 0,
      rim: 0,
    }),
  );
  const stalks = [-1, 1].map((side) =>
    doll.part(
      (m) => {
        tube(
          m,
          [
            [side * 24, -72, 0, 6],
            [side * 38, -100, 0, 5],
            [side * 44, -122, 0, 5],
          ],
          0.9,
          6,
        );
        ball(m, [side * 45, -128, 0], 13, 0.95, 8, 10);
      },
      { light: 0, rim: 0 },
    ),
  );
  const lamps = Array.from({ length: 12 }, () =>
    doll.part((m) => ball(m, [0, 0, 0], 13, 1, 6, 10), { light: 0, rim: 0 }),
  );
  // Only the far half of the beam, so it stays behind whatever it’s lifting.
  const beam = doll.part(
    (m) =>
      m.grid(18, 26, (u, v) => {
        const a = Math.PI * (1 + u);
        return [Math.cos(a), v, Math.sin(a), 0.2];
      }),
    { light: 0, rim: 0 },
  );

  const look = gaze(50, 12);
  const x = spring(26, 7.5),
    y = spring(26, 6.5, -262),
    lean = spring(60, 8),
    gulp = spring(320, 13),
    glow = spring(90, 17);
  const digits: Digit[] = numbers.map((_, spot) => ({
    spot,
    state: "standing",
    age: 0,
    y: ground,
    v: 0,
    twist: 0,
    squash: spring(340, 15),
  }));
  let wanted: number | undefined,
    shine = 0,
    alone = 0,
    next = 1.6,
    working = 0;

  const under = (spot: number) =>
    digits.find((digit) => digit.spot === spot && digit.state !== "aboard");
  const busy = () =>
    wanted !== undefined ||
    digits.some(({ state }) => state === "rising" || state === "falling");
  const nearest = (at: number) =>
    spots.reduce(
      (best, spot, i) =>
        Math.abs(spot - at) < Math.abs(spots[best]! - at) ? i : best,
      0,
    );
  function send(spot: number) {
    if (busy()) return;
    wanted = spot;
  }

  return doll.toy(
    (input) => {
      const { dt, time, dark, active } = input;
      alone = active ? 0 : alone + dt;
      // With nobody steering, it carries on by itself.
      if (alone > 1.2) next -= dt;
      else next = Math.max(next, 1.4);
      if (next < 0 && !busy()) {
        const standing = digits.filter(({ state }) => state === "standing");
        // Once it has taken everything, it puts everything back.
        if (!standing.length) working = -1;
        if (standing.length === digits.length) working = 1;
        const choices = spots
          .map((_, i) => i)
          .filter((spot) => !!under(spot) === working >= 0);
        const pick = choices[Math.floor(Math.random() * choices.length)];
        if (pick !== undefined) send(pick);
        next = between(1.1, 2.4);
      }

      const lifting = digits.find(({ state }) => state === "rising");
      const target =
        wanted !== undefined
          ? spots[wanted]!
          : lifting
            ? spots[lifting.spot!]!
            : active
              ? reach(input.x, 330)
              : x.x + 26 * Math.sin(time * 0.7);
      x.to(target, dt);
      const hover =
        active && wanted === undefined && !lifting
          ? reach((input.y + 200) / 500) * 60
          : 0;
      y.to(-262 + hover + 9 * Math.sin(time * 1.9), dt);
      lean.to(reach(x.v * 0.00055, 0.34), dt);
      gulp.to(0, dt);
      look.follow(input, [x.x, y.x - 60]);

      // In position: take what’s there, or drop something into the gap.
      if (
        wanted !== undefined &&
        Math.abs(x.x - spots[wanted]!) < 9 &&
        Math.abs(x.v) < 90
      ) {
        const there = under(wanted);
        const cargo = digits.filter(({ state }) => state === "aboard");
        if (there) {
          there.state = "rising";
          there.age = 0;
          there.twist = between(-1, 1) < 0 ? -1 : 1;
        } else if (cargo.length) {
          const digit = cargo[Math.floor(Math.random() * cargo.length)]!;
          Object.assign(digit, {
            state: "falling",
            spot: wanted,
            age: 0,
            y: y.x + hatch + 60,
            v: 120,
            twist: between(-0.5, 0.5),
          });
          gulp.v -= 9;
        }
        wanted = undefined;
      }
      // A click with nothing to do still flashes the beam.
      if (shine > 0) shine -= dt;

      const ship = place([x.x, y.x - 26 * gulp.x, 0], {
        roll: lean.x + 0.02 * Math.sin(time * 1.3),
        pitch: -0.1,
        size: [1 + 0.16 * gulp.x, 1 - 0.3 * gulp.x, 1 + 0.16 * gulp.x],
      });
      hull.at = ship;
      const bob = within(ship, place([12 * look.x.x, -76 + 5 * look.y.x, 0]));
      head.at = bob;
      const open = blink(time, 4.1);
      eyes.forEach((eye, i) => {
        const side = i ? 1 : -1;
        const turn = side * 0.42 + 0.5 * look.x.x,
          rise = -22 + 16 * look.y.x;
        eye.at = within(
          bob,
          place([Math.sin(turn) * 74, rise, Math.cos(turn) * 67], {
            yaw: turn,
            roll: side * 0.24,
            size: [1, open, 1],
          }),
        );
        eye.ink = dark ? 0 : 1;
      });
      head.ink = dark ? 2.3 : 1;
      stalks.forEach((stalk, i) => {
        const side = i ? 1 : -1;
        stalk.at = within(
          bob,
          place(
            [0, 0, 0],
            { roll: -lean.x * 1.4 + side * 0.05 * Math.sin(time * 5) },
            [side * 24, -72, 0],
          ),
        );
      });
      lamps.forEach((lamp, i) => {
        const a = (tau * i) / lamps.length + time * 0.35;
        const pulse = 0.5 + 0.5 * Math.sin(time * 5.5 - i * 2.1);
        lamp.at = within(
          ship,
          place([Math.cos(a) * 184, -21, Math.sin(a) * 184], {
            size: 0.75 + 0.4 * pulse,
          }),
        );
        lamp.ink = dark ? 0.55 + 0.45 * pulse : 0.25 + 0.75 * pulse;
      });

      const on = lifting || shine > 0 ? 1 : 0;
      glow.to(on, dt);
      beam.shown = glow.x > 0.02;
      const top = y.x + hatch - 6,
        length = (ground - top) * Math.min(1, glow.x * 1.15);
      beam.at = place([x.x, top, 0]);
      beam.warp = (at) => {
        const v = at[1]!;
        const r = mix(62, 142, v) * Math.min(1, glow.x + 0.15);
        const ring = (v * 4.2 + time * 1.7) % 1;
        at[0]! *= r;
        at[2]! *= r;
        at[1] = v * length;
        // Rings climb the beam.
        at[3] = (0.13 + 0.3 * swell(ring, 0, 0.25, 0.3, 0.6)) * glow.x;
      };

      digits.forEach((digit, i) => {
        const number = numbers[i]!;
        digit.age += dt;
        digit.squash.to(0, dt);
        number.shown = digit.state !== "aboard";
        const spot = spots[digit.spot ?? 0]!;
        let at: V3 = [spot, ground, 0],
          roll = 0,
          yaw = 0,
          size = 1;
        if (digit.state === "rising") {
          const t = digit.age / lift;
          const up = ease(t) * t;
          at = [
            mix(spot, x.x, up),
            mix(ground, y.x + hatch + 40, up) - 7 * ease(t / 0.2),
            0,
          ];
          size = mix(1, 0.16, ease((t - 0.35) / 0.65));
          roll = digit.twist * (0.1 * Math.sin(t * 16) * (1 - t) + 1.3 * up);
          yaw = digit.twist * up * 2.4;
          if (t >= 1) {
            digit.state = "aboard";
            digit.spot = undefined;
            gulp.v += 15;
          }
        } else if (digit.state === "falling") {
          digit.v += 2300 * dt;
          digit.y += digit.v * dt;
          if (digit.y >= ground) {
            digit.y = ground;
            digit.squash.v += Math.min(9, digit.v * 0.007);
            // One bounce, then it’s home.
            if (digit.v > 520) digit.v *= -0.24;
            else {
              digit.state = "standing";
              digit.twist = 0;
            }
          }
          const fallen = Math.min(1, (digit.y - y.x) / (ground - y.x));
          at = [spot, digit.y, 0];
          size = mix(0.3, 1, ease(fallen * 1.6));
          roll = digit.twist * (1 - fallen);
        } else if (digit.state === "standing") {
          // They get nervous as it goes over.
          const near = ease(1 - Math.abs(x.x - spot) / 190);
          roll = 0.028 * near * Math.sin(time * 34 + i * 2);
          at[1] -= 3 * near * Math.abs(Math.sin(time * 17 + i));
        }
        const squash = digit.squash.x;
        number.at = place(
          at,
          {
            roll,
            yaw,
            size: [size * (1 + 0.5 * squash), size * (1 - squash), size],
          },
          // Turn around its middle once it’s off the ground.
          digit.state === "standing" ? [0, 0, 0] : [0, -tall * 2.5 * size, 0],
        );
      });
      floor.at = place([0, 0, 0]);
    },
    (tapped) => {
      if (busy()) return;
      const spot = nearest(tapped);
      const empty = !under(spot);
      const cargo = digits.some(({ state }) => state === "aboard");
      if (empty && !cargo) shine = 0.6;
      else send(spot);
      alone = 0;
      next = between(2.2, 3.4);
    },
  );
}

// The picture for anyone who prefers less motion.
export function saucer() {
  const toy = saucerToy();
  const input = { dt: 1 / 60, x: 0, y: 0, vx: 0, vy: 0, held: false };
  toy.tap!(0, 0);
  for (let i = 0; i < 58; i++)
    toy.frame({
      ...input,
      time: i / 60,
      active: false,
      quiet: 0,
      dark: false,
      spin: 0,
      view: [0, 0],
    });
  toy.mesh.vertices = [...toy.vertices];
  return toy.mesh;
}
