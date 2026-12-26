import { part } from "../channels";
import {
  between,
  ease,
  place,
  puppet,
  reach,
  spring,
  swell,
  within,
  type Cut,
} from "../kit";
import { browser } from "../web";
import { digit } from "./digits";

const edge = 403; // inside the window frame
const home = -180; // where the player runs, counting from the left
const half = 40; // of the player that can hang over a ledge
const gravity = 2900;

// Click the tag and the window turns around to a game you can play. Click to
// jump. The window turns back after a fall.
export function browserToy() {
  const doll = puppet(browser());
  const [cursor] = doll.named(part.cursor),
    [tag] = doll.named(part.tag),
    [player] = doll.named(part.player);
  const ground = doll.named(part.platform);
  const moving: Cut[] = [cursor!, tag!, player!, ...ground];
  const window = doll.cuts.filter((cut) => !moving.includes(cut));
  const score = [0, 1].map(() => digit(doll, 17, 17));
  const x = spring(170, 22),
    y = spring(170, 22),
    press = spring(500, 26),
    raise = spring(180, 13),
    squash = spring(420, 17);
  const lean: [number, number] = [0, 0];
  // Seconds since the click, the first frame of the game, and the fall.
  let since = 99,
    fallen = 99,
    playing = false,
    turned = 0;
  let height = 0,
    speed = 0,
    grounded = true,
    wanted = 0,
    pace = 300,
    jumped = 0;
  let ledges = ground.map(() => ({ from: 0, wide: 190, passed: true }));

  function begin() {
    pace = 300;
    height = speed = jumped = 0;
    grounded = true;
    ledges = [
      { from: -430, wide: 760, passed: false },
      { from: 480, wide: 330, passed: false },
      { from: 960, wide: 300, passed: false },
    ];
  }
  ground.forEach((cut, i) => {
    cut.warp = (at) => {
      if (!playing && turned === 0) return;
      const { from, wide } = ledges[i]!;
      const along = (at[0]! - cut.center[0]) / 190 + 0.5;
      // The back of the window reads from right to left.
      at[0] = -Math.min(edge, Math.max(-edge, from + along * wide));
    };
  });
  player!.warp = (at) => {
    at[1] = Math.min(306, at[1]! - height);
  };

  function run(dt: number) {
    pace = Math.min(560, pace + dt * 9);
    for (const ledge of ledges) ledge.from -= pace * dt;
    const before = height;
    if (!grounded || speed) {
      speed -= gravity * dt;
      height += speed * dt;
    }
    const under = ledges.some(
      ({ from, wide }) => from < home + half && from + wide > home - half,
    );
    if (under && before >= -14 && height <= 0) {
      if (!grounded) squash.v -= 5;
      height = speed = 0;
      grounded = true;
    } else if (!under && height <= 0 && grounded) grounded = false;
    wanted -= dt;
    // A click just before landing still counts.
    if (wanted > 0 && grounded) {
      speed = 990;
      grounded = false;
      wanted = 0;
      squash.v += 4;
    }
    for (const ledge of ledges) {
      const end = ledge.from + ledge.wide;
      if (!ledge.passed && end < home - half) {
        ledge.passed = true;
        jumped = Math.min(99, jumped + 1);
      }
      if (end > -edge - 30) continue;
      const far = Math.max(...ledges.map((l) => l.from + l.wide));
      ledge.from = far + between(0.36, 0.52) * pace;
      ledge.wide = between(0.75, 1.15) * Math.max(250, pace * 0.8);
      ledge.passed = false;
    }
    if (height < -60 && fallen > 90) fallen = 0;
  }

  return doll.toy(
    (input) => {
      const { dt, time, view } = input;
      const active =
        input.active && Math.abs(input.x) < 470 && Math.abs(input.y) < 420;
      since += dt;
      fallen += dt;
      if (playing && since > 0.55 && fallen > 0.9) run(dt);
      else if (playing && fallen < 0.9) {
        speed -= gravity * dt;
        height += speed * dt;
      }
      if (playing && fallen > 1.15 && fallen < 90) playing = false;
      const target = playing ? ease((since - 0.16) / 0.5) : 0;
      turned += (target - turned) * (playing ? 1 : 1 - Math.exp(-dt * 7));
      if (!playing && turned < 0.004) turned = 0;
      lean[0] = Math.PI * turned;
      lean[1] = -0.15 * turned;
      const root = place([0, 56 * turned, 0]);
      for (const cut of window) cut.at = root;

      // The arrow goes where the real one is. Alone, it clicks for itself.
      const beat = time % 4.8;
      const over = swell(beat, 1.1, 1.82, 2.26, 3.04);
      const tapping =
        since < 0.26
          ? swell(since, 0, 0.08, 0.13, 0.26)
          : active
            ? 0
            : swell(beat, 1.85, 2, 2.03, 2.21);
      let tx = -66 * over,
        ty = -56 * over;
      if (active && turned < 0.3) {
        const [yaw, pitch] = view;
        const px = (input.x - 180 * Math.sin(yaw)) / Math.cos(yaw);
        const depth = 180 * Math.cos(yaw) - px * Math.sin(yaw);
        const py = (input.y - depth * Math.sin(pitch)) / Math.cos(pitch);
        tx = Math.min(420, Math.max(-420, px)) - 306;
        ty = Math.min(330, Math.max(-320, py)) - 137;
      }
      x.to(tx, dt);
      y.to(ty, dt);
      press.to(tapping, dt);
      cursor!.at = within(
        root,
        place([x.x, y.x, -56 * press.x], { size: 1 - ease(turned / 0.3) }),
      );
      // The tag rises to meet the arrow and sinks under a click.
      const near =
        active && turned === 0
          ? 1 - ease((Math.hypot(x.x + 306, (y.x + 77) * 1.4) - 200) / 160)
          : 0;
      raise.to(near, dt);
      tag!.at = within(root, place([0, 0, 26 * raise.x - 40 * press.x]));
      tag!.ink = 1 - 0.37 * reach(press.x);

      squash.to(0, dt);
      const stretch = 1 + Math.max(-0.45, Math.min(0.4, squash.x));
      const stride = playing && grounded ? Math.sin(time * 26) * 4 : 0;
      const step = turned ? -home + 8 : 0;
      player!.at = within(
        root,
        place(
          [step, -Math.abs(stride), 0],
          {
            roll: grounded ? 0 : reach(speed / 5200, 0.22),
            size: [2 - stretch, stretch, 1],
          },
          [-8, 113, 0],
        ),
      );
      score.forEach((digit, i) => {
        digit.shown = turned > 0.5;
        digit.value = i ? jumped % 10 : Math.floor(jumped / 10);
        if (fallen < 90 && fallen % 0.3 > 0.18) digit.shown = false;
        // Facing the other way, a numeral has to be turned around too.
        digit.at = within(
          root,
          place([336 - i * 68, -238, -135], { yaw: Math.PI }),
        );
      });
    },
    () => {
      if (playing) {
        if (since > 0.5) wanted = 0.13;
        return;
      }
      if (turned) return;
      playing = true;
      since = 0;
      fallen = 99;
      begin();
    },
    { lean },
  );
}
