import { surprise } from "../../holidays/today";
import { nextLaunch } from "../../live";
import { part } from "../channels";
import {
  ball,
  between,
  ease,
  flecks,
  mix,
  place,
  puppet,
  reach,
  seen,
  spring,
  swell,
  within,
} from "../kit";
import { clamp } from "../mesh";
import { rocketry, telemetry } from "../rocketry";
import { digit } from "./digits";

const base = 321; // the bottom of the engine bell
const liftoff = 0.5,
  gone = 1.75,
  back = 2.3,
  touchdown = 3.75;
const ceiling = 1720;

// Nudge the rocket and it wobbles on its stand. Click to launch it, and it
// comes back to land. When a real one is about to go, the monitor counts down
// and this one leaves at the same moment.
export function rocketToy() {
  const doll = puppet(rocketry());
  const [rocket] = doll.named(part.rocket),
    traces = doll.named(part.trace);
  const still = [...doll.named(part.body), ...doll.named(part.monitor)];
  const plume = doll.part(
    (m) => m.lathe(18, (u, c, s) => [c, u, s, 0.86 - u * 0.5], 18),
    { light: 0, rim: 0 },
  );
  const smoke = flecks(
    Array.from({ length: 26 }, () =>
      doll.part((m) => ball(m, [0, 0, 0], 1, 0.5, 8, 12), {
        light: 0.5,
        rim: 0.2,
      }),
    ),
  );
  const numbers = [0, 1, 2, 3].map(() => digit(doll, 16, 21));
  const colon = doll.part(
    (m) => {
      for (const y of [-26, 16])
        m.grid(1, 1, (u, v) => [(u - 0.5) * 17, y + v * 17, 0, 0.96]);
    },
    { light: 0, rim: 0 },
  );
  // The monitor plots what the rocket does, a few samples a second.
  const record = telemetry.map((line) => [...line] as number[]);
  traces.forEach((trace, i) => {
    trace.warp = (at, index) => {
      const along = Math.floor(index / 4) + (index % 2);
      const value = record[i]![along]!;
      at[0] = (45 + 18 * along) * 0.87 + 98;
      at[1] =
        (180 + i * 89 - 8 * value) * 0.87 + 52 + (index % 4 > 1 ? 5.5 : -5.5);
    };
  });

  const roll = spring(52, 1.9),
    pitch = spring(52, 1.9),
    settle = spring(300, 14);
  let since = 99,
    sampled = 0,
    puffed = 0,
    calm = 0,
    landed = true,
    cheered = true,
    left = Infinity;

  function go() {
    if (since < touchdown + 0.5) return;
    since = 0;
    landed = cheered = false;
  }
  return doll.toy(({ dt, time, x, y, vx, vy, active, view }) => {
    since += dt;
    const launch = nextLaunch();
    const before = left;
    left = launch ? (Date.parse(launch.at) - Date.now()) / 1000 : Infinity;
    if (before > liftoff && left <= liftoff && left > -5) go();

    const t = since;
    const up = t < gone ? Math.max(0, (t - liftoff) / (gone - liftoff)) : 0;
    const down = clamp((t - back) / (touchdown - back));
    const flying = t > liftoff && t < touchdown;
    const altitude = !flying
      ? 0
      : t < back
        ? ceiling * (t < gone ? up ** 2.3 : 1)
        : ceiling * (1 - down) ** 2.1;
    const wide = swell(t, 0.05, 1.2, 2.9, 4);
    const root = place([0, 108 * wide, 0], { size: 1 - 0.41 * wide });

    // A passing pointer shoves it, more so near the top.
    const [, nose] = seen([0, -489, 0], view),
      [, tail] = seen([0, 271, 0], view);
    const [middle] = seen([0, 0, 0], view);
    if (
      active &&
      !flying &&
      Math.abs(x - middle) < 105 &&
      y > nose &&
      y < tail
    ) {
      const lever = 0.25 + (0.9 * (tail - y)) / (tail - nose);
      roll.v += reach(vx / 900, 1.6) * lever * dt * 13;
      pitch.v += reach(-vy / 900, 1.6) * lever * dt * 5;
    }
    if (!landed && t >= touchdown) {
      landed = true;
      settle.v += 420;
      roll.v += between(0.5, 0.8) * (Math.random() < 0.5 ? -1 : 1);
    }
    if (!cheered && t > gone + 0.1) {
      cheered = true;
      surprise();
    }
    roll.to(0, dt);
    pitch.to(0, dt);
    const tilt = 0.36;
    if (Math.abs(roll.x) > tilt) {
      roll.x = Math.sign(roll.x) * tilt;
      roll.v *= -0.3;
    }
    const shake =
      swell(t, 0.02, 0.3, 0.7, 1.4) * Math.sin(time * 83) * 5 +
      swell(t, 3.1, 3.4, 3.7, 3.8) * Math.sin(time * 83) * 3;
    const steer = flying && t > back ? Math.sin(t * 7) * 0.07 * (1 - down) : 0;
    const far = 1 - 0.72 * ease(altitude / 900);
    const drift = 0.087 * altitude;
    // It rocks on the edge of the engine bell.
    const foot = 56 * Math.sign(roll.x);
    const body = within(
      root,
      within(
        place([shake + drift, settle.to(0, dt) - altitude, 0], { size: far }, [
          0,
          base,
          0,
        ]),
        place([0, 0, 0], { roll: roll.x + steer, pitch: pitch.x }, [
          foot,
          base,
          0,
        ]),
      ),
    );
    rocket!.at = body;
    for (const cut of still) cut.at = root;

    const burn = Math.max(
      swell(t, 0.04, 0.4, gone, gone + 0.05),
      swell(t, back + 0.25, back + 0.6, touchdown - 0.08, touchdown),
    );
    plume.shown = burn > 0.02;
    const clearance = 40 + altitude / Math.max(0.2, far);
    const length = Math.min(clearance, 330 * burn);
    plume.at = within(body, place([0, base - 4, 0]));
    plume.warp = (at) => {
      const u = at[1]!;
      const wobble = Math.sin(u * 30 - time * 47);
      const wide = 38 * (1 - u) * (1.05 + 0.22 * wobble) * (0.6 + 0.4 * burn);
      at[0]! *= wide;
      at[2]! *= wide;
      at[1] = u * length;
      at[3]! += wobble * 0.13;
    };
    // Smoke rolls away from the pad while the exhaust can reach it.
    if (burn > 0.2 && altitude < 420 && time > puffed) {
      puffed = time + 0.045;
      const side = Math.random() < 0.5 ? -1 : 1;
      smoke.emit(
        [side * 40, 316, between(60, 150)],
        [side * between(240, 520), between(-60, 10), between(-60, 90)],
        between(0.9, 1.5),
        between(46, 92),
        2,
      );
    }
    smoke.frame(dt, { gravity: -150, drag: 1.5 }, root);

    const moving = flying || Math.abs(roll.x) + Math.abs(roll.v) * 0.2 > 0.03;
    calm = moving ? 0 : calm + dt;
    if (calm < 0.5 && time > sampled) {
      sampled = time + 0.075;
      const speedometer = flying
        ? 8 * (t < gone ? up ** 0.8 : t < back ? 1 : (1 - down) ** 0.7)
        : 0;
      const values = [
        speedometer + (burn ? between(0, 0.7) : 0),
        reach(3 + roll.x * 16 + (burn ? between(-0.7, 0.7) : 0), 8),
      ];
      record.forEach((line, i) => {
        line.shift();
        line.push(Math.max(0, values[i]!));
      });
    }
    traces.forEach((trace) => {
      trace.at = root;
      trace.shown = !launch;
    });
    // Idle, a pulse still sweeps across the screen.
    const sweep = mix(
      0.45,
      1,
      1 - swell((time * 0.33) % 1, 0.72, 0.87, 0.985, 1),
    );
    for (const trace of traces) trace.ink = calm > 0.5 ? sweep : 1;

    const total = Math.max(0, Math.ceil(left));
    const [big, small] =
      total >= 3600
        ? [Math.floor(total / 3600), Math.floor((total % 3600) / 60)]
        : [Math.floor(total / 60), total % 60];
    const screen = (n: number) => within(root, place([278 + n, 220, 268]));
    numbers.forEach((number, i) => {
      const value = i < 2 ? big : small;
      number.shown = !!launch && (total > 0 || time % 0.6 < 0.4);
      number.value = i % 2 ? value % 10 : Math.floor(value / 10) % 10;
      number.at = screen([-112, -50, 50, 112][i]!);
    });
    colon.shown = !!launch && time % 1 < 0.6;
    colon.at = screen(0);
  }, go);
}
