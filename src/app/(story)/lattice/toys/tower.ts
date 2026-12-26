import { part } from "../channels";
import {
  between,
  block,
  ease,
  place,
  puppet,
  reach,
  seen,
  spring,
  turned,
  within,
  type Cut,
  type V3,
} from "../kit";
import { towerScene } from "../scenes";
import { tower } from "../tower";

const rebuilds = 5; // before there’s a screw left over
const floor = 407;
// How the reader sees the case, and how far out the screw lands.
const front = towerScene.yaw,
  aside = 425;

// Take the PC apart and put it back together. The fans spin with a flick.
export function towerToy() {
  const doll = puppet(tower());
  const panels = doll.named(part.panel);
  const paired = (a: Cut, b: Cut) => String(a.joint) === String(b.joint);
  // Whatever travels farthest leaves first and comes home last. That way
  // nothing passes through the part in front of it.
  const steps = panels
    .filter((cut, i) => panels.findIndex((other) => paired(cut, other)) === i)
    .map((cut) => ({
      joint: cut.joint,
      cuts: panels.filter((other) => paired(cut, other)),
      landed: true,
    }))
    .sort((a, b) => Math.hypot(...b.joint) - Math.hypot(...a.joint));
  const last = steps.length - 1;
  const away = 1.35,
    beat = 0.085,
    trip = 0.28;
  const done = away + last * beat + trip;
  const fans = [...doll.named(part.intake), ...doll.named(part.cooler)].map(
    (cut) => {
      const side = cut.channel === part.cooler;
      // The blades travel with the panel that holds their rim.
      const mount = panels.find(({ joint }) =>
        side ? joint[0] === -479 : joint[2] === 415,
      )!;
      return { cut, mount, side, angle: 0, rate: 1.2 };
    },
  );
  const screw = doll.part(
    (m) => {
      turned(
        m,
        [
          [-60, 0, 0.92],
          [-60, 40, 0.92],
          [-60, 40, 0.98],
          [-32, 40, 0.98],
          [-32, 18, 0.2],
          ...[0, 1, 2, 3].flatMap((i): [number, number, number][] => [
            [-28 + i * 27, 22, 0.98],
            [-14 + i * 27, 22, 0.98],
            [-13 + i * 27, 13, 0.3],
            [-2 + i * 27, 13, 0.3],
          ]),
          [84, 0, 0.98],
        ],
        [0, 0, 0],
        20,
      );
      block(m, [0, -62, 0], [62, 3, 13], 0);
      block(m, [0, -62, 0], [13, 3, 62], 0);
    },
    { light: 0.12, rim: 0 },
  );
  screw.shown = false;
  const loose = {
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    angle: 0,
    whirl: 0,
    roll: 0,
    tumble: 0,
  };

  const jolt = spring(300, 14),
    twist = spring(220, 10),
    hover = spring(40, 7);
  const lean: [number, number] = [0, 0];
  let since = 99,
    built = 0;

  return doll.toy(
    ({ dt, time, x, y, vx, vy, active, view }) => {
      since += dt;
      const open =
        ease(since / 0.34) *
        (1 - ease((since - away - 0.75) / (done - away - 0.65)));
      const fastest = Math.max(...fans.map(({ rate }) => Math.abs(rate)));
      // Spin the fans hard enough and they start to lift the case.
      const thrust = Math.min(1, Math.max(0, fastest - 13) / 22);
      hover.to(thrust * 58, dt);
      const tremble = thrust * Math.sin(time * 61) * 3;
      const root = place(
        [tremble, jolt.to(0, dt) - hover.x, 0],
        {
          roll: twist.to(0, dt) + 0.05 * thrust * Math.sin(time * 5.2),
          size: 1 - 0.47 * open,
        },
        [0, 60, 0],
      );
      lean[0] = 0.16 * open;
      lean[1] = 0.06 * open;

      steps.forEach((step, order) => {
        // Pieces overshoot on the way out and come home one at a time.
        const out = Math.min(
          1,
          Math.max(0, since - 0.04 - order * 0.022) / 0.5,
        );
        const back = Math.min(
          1,
          Math.max(0, since - away - (last - order) * beat) / trip,
        );
        const pop = 1 + 2.2 * (out - 1) ** 3 + 1.2 * (out - 1) ** 2;
        const far = since > done ? 0 : pop * (1 - back * back);
        const [px, py, pz] = step.joint;
        if (back >= 1 && !step.landed) {
          step.landed = true;
          jolt.v += py < 0 ? 120 : -70;
          twist.v -= Math.sign(px) * 0.28;
          if (order === 0) finish();
        }
        const at = within(root, place([px * far, py * far, pz * far]));
        for (const cut of step.cuts) cut.at = at;
      });
      for (const fan of fans) {
        const { cut, mount, side } = fan;
        const [sx, sy] = seen(cut.joint, view);
        const rx = x - sx,
          ry = y - sy;
        const distance = Math.hypot(rx, ry);
        if (active && distance < 150 && since > done) {
          // Only motion around the hub turns the blades.
          const push = (rx * vy - ry * vx) / Math.max(50, distance) / 90;
          fan.rate = reach(fan.rate + reach(push, 14) * dt * 11, 46);
        }
        const idle = side ? 1.38 : 1.12;
        fan.rate += (idle - fan.rate) * (1 - Math.exp(-dt * 0.55));
        fan.angle += fan.rate * dt + (since < done ? 5 * open * dt : 0);
        cut.at = within(
          mount.at,
          place(
            [0, 0, 0],
            side ? { pitch: -fan.angle } : { roll: fan.angle },
            cut.joint,
          ),
        );
      }

      if (screw.shown) {
        const s = loose;
        const rest = floor - 46;
        s.vy += 2600 * dt;
        s.y += s.vy * dt;
        s.x += s.vx * dt;
        if (s.y > rest) {
          s.y = rest;
          s.vy = s.vy > 180 ? -s.vy * 0.36 : 0;
          s.tumble *= s.vy ? 0.6 : 0;
        }
        const [c, r] = [Math.cos(front), Math.sin(front)];
        // It lies in front of the case and slides from side to side.
        const at: V3 = [s.x * c - aside * r, s.y, s.x * r + aside * c];
        if (!s.vy) {
          const [sx, sy] = seen(at, view);
          // Flick it and it spins like a bottle.
          if (active && Math.hypot(sx - x, sy - y) < 100 && Math.abs(vx) > 60) {
            const shove = reach(vx * 0.8 - s.vx, 700) * Math.min(1, dt * 14);
            s.vx += shove;
            s.whirl += shove * 0.03;
          }
        }
        s.vx *= Math.exp(-dt * 2.4);
        // It comes to rest on its side, where it looks most like a screw.
        s.whirl -= Math.sin(2 * s.angle + 0.5) * 9 * dt;
        s.whirl *= Math.exp(-dt * 1.6);
        if (s.x < 120 || s.x > 400) {
          s.x = Math.min(400, Math.max(120, s.x));
          s.vx *= -0.45;
        }
        s.angle += s.whirl * dt;
        s.tumble *= Math.exp(-dt * 1.2);
        s.roll += s.tumble * dt;
        screw.at = within(
          root,
          within(
            place(at, { yaw: s.angle - front, roll: s.tumble * 0.12 }),
            place([0, 0, 0], { roll: Math.PI / 2, pitch: s.roll, size: 1.2 }),
          ),
        );
      }
      function finish() {
        jolt.v += 260;
        built++;
        if (built !== rebuilds) return;
        screw.shown = true;
        Object.assign(loose, {
          x: 300,
          y: -60,
          vx: between(60, 130),
          vy: -620,
          whirl: -3.5,
          tumble: 9,
        });
      }
    },
    () => {
      if (since < done + 0.2) return;
      since = 0;
      for (const step of steps) step.landed = false;
      jolt.v -= 200;
    },
    { lean },
  );
}
