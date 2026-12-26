import { part } from "../channels";
import {
  apply,
  block,
  ease,
  mix,
  place,
  puppet,
  spring,
  swell,
  type V3,
} from "../kit";
import { drowsy } from "../playback";
import { portrait } from "../portrait";

const letter = ["11111", "00010", "00100", "01000", "11111"];

// Leave the page alone for a minute and the portrait falls asleep. The next
// movement wakes it with a start.
export function napToy() {
  const doll = puppet(portrait());
  const [head] = doll.named(part.head),
    [lead] = doll.named(part.lead),
    [shoulders] = doll.named(part.body);
  // One end of the cord is on the headset and the other rests on a shoulder.
  lead!.warp = (at) => {
    const [x, y, z] = at as unknown as V3;
    const hold = ease((y + 9) / 235);
    apply(head!.at, [x, y, z]).forEach((n, i) => {
      at[i] = mix(n, at[i]!, hold);
    });
  };
  const zs = [0, 1, 2].map(() =>
    doll.part(
      (m) =>
        letter.forEach((row, j) =>
          [...row].forEach((bit, i) => {
            if (bit === "1")
              block(m, [(i - 2) * 20, (j - 2) * 20, 0], [20, 20, 12], 0.92);
          }),
        ),
      { light: 0, rim: 0 },
    ),
  );
  const slump = spring(46, 8),
    jump = spring(170, 9),
    glance = spring(60, 11);
  let asleep = 0,
    awake = 99;

  return doll.toy(({ dt, quiet }) => {
    const sleepy = quiet >= drowsy;
    if (sleepy) {
      asleep += dt;
      awake = 0;
    } else if (awake === 0 && asleep) {
      // Caught.
      if (asleep > 1.2) {
        jump.v += 420;
        slump.v -= 7;
      }
      asleep = 0;
      awake = dt;
    } else awake += dt;

    // The head drops, catches itself once, then gives in.
    const nod = !sleepy
      ? 0
      : asleep < 2.2
        ? 0.5 * ease(asleep / 1.9)
        : asleep < 3
          ? 0.12
          : 1;
    slump.to(nod, asleep > 2.2 && asleep < 3 ? dt * 1.8 : dt);
    jump.to(0, dt);
    // Look around as if nothing happened.
    glance.to(
      swell(awake, 0.35, 0.55, 0.8, 1) - swell(awake, 1.05, 1.25, 1.5, 1.8),
      dt,
    );
    const deep = ease((asleep - 3.4) / 1.4);
    const breath = deep * Math.sin((asleep - 3.4) * 1.55);
    shoulders!.at = place(
      [0, -jump.x * 0.35 - 5 * breath, 0],
      { size: [1 + 0.008 * breath, 1 + 0.012 * breath, 1] },
      [0, 460, 0],
    );
    head!.at = place(
      [18 * slump.x, 26 * slump.x - jump.x - 7 * breath, 0],
      {
        roll: 0.27 * slump.x + 0.012 * breath,
        pitch: 0.22 * slump.x,
        yaw: -0.2 * glance.x,
      },
      [70, 150, 0],
    );
    zs.forEach((z, i) => {
      const t = ((asleep - 4.2 - i * 1.15) / 3.45) % 1;
      z.shown = deep === 1 && asleep > 4.2 + i * 1.15;
      z.at = place(
        [-300 - 90 * t + 26 * Math.sin(t * 7 + i), -90 - 350 * t, 260],
        {
          size:
            (0.42 + 0.72 * t) * ease(t / 0.12) * (1 - ease((t - 0.8) / 0.2)),
        },
      );
    });
    const settled =
      Math.abs(slump.x) + Math.abs(slump.v) + Math.abs(glance.x) < 0.002 &&
      Math.abs(jump.x) + Math.abs(jump.v) < 0.05;
    return !sleepy && awake > 1.9 && settled;
  });
}
