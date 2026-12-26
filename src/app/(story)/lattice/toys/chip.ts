import { part } from "../channels";
import { chip } from "../chip";
import { tau } from "../mesh";
import {
  ease,
  place,
  puppet,
  reach,
  seen,
  spring,
  swell,
  within,
  type V3,
} from "../kit";

const gravity = 2300;

// Flip the lid like a coin. The pins twang when the pointer runs along them.
export function chipToy() {
  const doll = puppet(chip());
  const pins = doll.named(part.pin).map((pin) => ({
    pin,
    bend: spring(820, 7),
    near: false,
  }));
  const cores = doll.named(part.core);
  const lid = doll.named(part.chipCover);
  const base = doll.named(part.substrate);
  const die = [...doll.named(part.body), ...cores];
  const tiltX = spring(130, 12),
    tiltY = spring(130, 12),
    lift = spring(130, 12),
    sink = spring(150, 11),
    bounce = spring(240, 10);
  const lean: [number, number] = [0, 0];
  let since = 99,
    height = 0,
    speed = 0,
    airtime = 1;

  return doll.toy(
    ({ dt, time, x, y, vx, vy, active, view }) => {
      since += dt;
      const flying = height > 0 || speed !== 0;
      if (flying) {
        speed -= gravity * dt;
        height += speed * dt;
        if (height <= 0) {
          const hit = Math.min(1, -speed / 1300);
          height = 0;
          speed = hit > 0.1 ? -speed * 0.3 : 0;
          bounce.v -= 620 * hit;
          for (const { bend } of pins) bend.v -= 900 * hit;
        }
      }
      const open = swell(since, 0, 0.3, 1.02, 1.4);
      const close = active ? 1 - ease(Math.hypot(x, y) / 520) : 0;
      // The lid leans toward the pointer, as if it were magnetic.
      tiltX.to(close && reach(x / 300), dt);
      tiltY.to(close && reach(y / 300), dt);
      lift.to(close * 30, dt);
      const drop = 200 * sink.to(open, dt);
      const root = place([54 * open, -26 * open, bounce.to(0, dt)], {
        size: 1 - 0.22 * open,
      });
      lean[0] = -0.38 * open;

      const turn = tau * Math.min(1, since / airtime);
      const cover = within(
        root,
        place(
          [0, 0, lift.x + height],
          { yaw: tiltX.x * 0.09, pitch: -tiltY.x * 0.09 - turn },
          [0, 0, 60],
        ),
      );
      for (const cut of lid) cut.at = cover;
      for (const cut of die) cut.at = root;
      const board = within(root, place([0, 0, -drop]));
      for (const cut of base) cut.at = board;
      // The cores light up from the middle while the lid is off.
      cores.forEach((core) => {
        const [i, j] = core.joint;
        const wave = Math.hypot(i - 1.5, j - 1.5) * 0.09;
        const flash = swell(since - 0.12 - wave, 0, 0.09, 0.12, 0.42);
        const again = swell(since - 0.62 - wave, 0, 0.09, 0.12, 0.42);
        core.ink = 1 + 0.9 * Math.max(flash, again);
      });
      const speedy = Math.min(1, Math.hypot(vx, vy) / 900);
      pins.forEach(({ pin, bend }, i) => {
        // A pulse travels clockwise around the package.
        const pulse = (((time * 0.28 - pin.joint[0] / 48) % 1) + 1) % 1;
        pin.ink = 1 - 0.62 * swell(pulse, 0, 0.06, 0.09, 0.19);
        const [px, py] = seen(pin.center, view);
        const near = active && Math.hypot(px - x, py - y) < 58;
        if (near && !pins[i]!.near) bend.v -= 260 + 900 * speedy;
        pins[i]!.near = near;
        bend.to(near ? -16 : 0, dt);
        const [cx, cy] = pin.center;
        const out: V3 = [Math.sign(cx), Math.sign(cy), 0];
        const side = Math.abs(cx) > Math.abs(cy);
        const angle = bend.x * 0.0075;
        pin.at = within(
          board,
          place(
            [0, 0, 0],
            side ? { yaw: out[0] * angle } : { pitch: -out[1] * angle },
            [side ? out[0] * 312 : cx, side ? cy : out[1] * 312, -50],
          ),
        );
      });
    },
    () => {
      if (since < 1.35) return;
      since = 0;
      speed = 1250;
      height = 0.01;
      airtime = (2 * speed) / gravity;
      bounce.v -= 380;
    },
    { lean },
  );
}
