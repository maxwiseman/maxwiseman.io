import { blocksOf, message } from "./lettering";
import {
  between,
  clampUp,
  ease,
  flecks,
  heartLine,
  place,
  puppet,
  reach,
  slab,
  spring,
  tube,
  within,
  type V3,
} from "../../lattice/kit";

const w = 392,
  h = 262;
const puffy = (ink: number) => (v: number) => ink - 0.12 * (1 - v);

export function letter() {
  const doll = puppet();
  const envelope = doll.part(
    (m) => {
      const edge = 0.9;
      // The back sheet, then the pocket with a notch for the flap.
      m.grid(1, 1, (u, v) => [w * (2 * u - 1), h * (2 * v - 1), -14, 0.5]);
      const notch = (u: number) => -h + (h + 34) * (1 - Math.abs(2 * u - 1));
      m.grid(44, 14, (u, v) => {
        const y = notch(u) + (h - notch(u)) * v;
        const x = w * (2 * u - 1);
        const bow = 10 * Math.sin(Math.PI * u) * v;
        return [x, y, 12 + bow, 0.26];
      });
      const line = (points: V3[], r: number, ink: number) =>
        tube(
          m,
          points.map(([x, y, z]) => [x, y, z, r]),
          ink,
          6,
          (points.length - 1) * 5,
        );
      for (const s of [-1, 1]) {
        // Folds from the bottom corners meet under the seal.
        line(
          [
            [s * w, h, 14],
            [s * w * 0.5, h * 0.56, 20],
            [0, 40, 26],
          ],
          5,
          0.8,
        );
        line(
          [
            [s * w, -h, 12],
            [s * w * 0.5, -h * 0.44, 16],
            [0, 34, 22],
          ],
          6,
          0.86,
        );
        line(
          [
            [s * w, -h, 0],
            [s * w, 0, 0],
            [s * w, h, 0],
          ],
          11,
          edge,
        );
      }
      line(
        [
          [-w, h, 0],
          [0, h, 0],
          [w, h, 0],
        ],
        11,
        edge,
      );
      line(
        [
          [-w, -h, -22],
          [0, -h, -22],
          [w, -h, -22],
        ],
        7,
        edge,
      );
    },
    { light: 0.3, rim: 0 },
  );
  const flap = doll.part(
    (m) => {
      for (const z of [0, 7])
        m.grid(30, 12, (u, v) => {
          const x = w * (2 * u - 1) * (1 - v);
          // Round the tip off.
          return [
            x,
            -h + (h + 62) * (1 - (1 - v) ** 1.12),
            24 + z * (1 - v),
            z ? 0.42 : 0.6,
          ];
        });
      for (const s of [-1, 1])
        tube(
          m,
          [
            [s * w, -h, 28, 7],
            [s * w * 0.5, -h + 164, 28, 7],
            [0, 60, 28, 7],
          ],
          0.92,
          6,
        );
    },
    { light: 0.3, rim: 0 },
  );
  const seal = doll.part(
    (m) => slab(m, heartLine(84), 10, puffy(0.95), { puff: 30, sides: 44 }),
    { light: 0.55, rim: 0.2 },
  );
  const note = doll.part(
    (m) => {
      slab(
        m,
        (u) => {
          // A rectangle, walked around its edge.
          const t = (u * 4) % 4,
            k = 2 * (t % 1) - 1;
          const [x, y] = [
            [k, -1],
            [1, k],
            [-k, 1],
            [-1, -k],
          ][Math.min(3, Math.floor(t))]!;
          return [x! * 346, y! * 214];
        },
        6,
        (v) => (v > 0.99 ? 0.9 : 0.1),
        { sides: 40, rows: 24 },
      );
      blocksOf(m, message, [0, -44, 5], 30, 4, 0.94);
    },
    { light: 0.12, rim: 0 },
  );
  const hearts = flecks(
    Array.from({ length: 12 }, () =>
      doll.part(
        (m) => slab(m, heartLine(58), 8, puffy(0.92), { puff: 24, sides: 30 }),
        { light: 0.6, rim: 0.2 },
      ),
    ),
  );

  const x = spring(18, 5),
    y = spring(18, 5),
    lift = spring(70, 11),
    slip = spring(80, 11),
    beat = spring(330, 13, 1),
    twist = spring(40, 4);
  let open = false,
    since = 99,
    pulse = 0,
    release = 0,
    left = 0;

  return doll.toy(
    (input) => {
      const { dt, time, active } = input;
      since += dt;
      if (open && since > 6.5) {
        open = false;
        since = 0;
      }
      const gap = active ? Math.hypot(input.x, input.y) : 999;
      const close = 1 - ease((gap - 120) / 360);
      x.to(active ? reach(input.x / 480) * 30 : 0, dt);
      y.to(active ? reach(input.y / 480) * 24 : 0, dt);
      if (active) twist.v += reach(input.vx * 0.0006, 2) * dt * 9 * close;
      twist.to(0, dt);
      // Come closer and its heart races.
      pulse += dt * (0.85 + 1.5 * close);
      const p = pulse % 1;
      beat.to(p < 0.09 || (p > 0.24 && p < 0.33) ? 1.26 : 1, dt);
      // The flap can’t help peeking open either.
      lift.to(open ? 3.42 : 0.34 * close + 0.03 * Math.sin(time * 1.3), dt);
      slip.to(open && since > 0.34 ? 1 : 0, dt);
      // Make room as the flap goes up, before the page does.
      const out = clampUp(Math.max(slip.x, Math.min(1, lift.x / 3) ** 2));
      const whole = place(
        [x.x, y.x + 11 * Math.sin(time * 1.25) + 118 * out, 0],
        {
          yaw: 0.16 * reach(x.x / 30) + twist.x,
          pitch: -0.1 * reach(y.x / 24),
          roll: -0.055 + 0.03 * Math.sin(time * 0.8),
          size: 1 - 0.13 * out,
        },
      );
      envelope.at = whole;
      const hinge = within(
        whole,
        place([0, 0, 0], { pitch: clampUp(lift.x) }, [0, -h, 0]),
      );
      flap.at = hinge;
      seal.at = within(hinge, place([0, 12, 44], { size: 0.94 * beat.x }));
      const wave = 0.03 * Math.sin(time * 2.2) * out;
      note.at = within(
        whole,
        place([0, 34 - 268 * slip.x, -8], { roll: wave }),
      );
      if (open && since > 0.42 && left > 0 && dt) {
        release -= dt;
        if (release < 0) {
          release = 0.085;
          left--;
          // Leave the message clear.
          const side = left % 2 ? 1 : -1;
          hearts.emit(
            [side * between(170, 330), -h + 60, 30],
            [side * between(-30, 190), between(-620, -330), between(20, 150)],
            between(1.7, 2.7),
            between(0.55, 1.05),
            1.1,
          );
        }
      }
      hearts.frame(dt, { gravity: -26, drag: 1.1, sway: 16 }, whole);
    },
    () => {
      if (since < 0.6) return;
      open = !open;
      since = 0;
      left = 11;
      twist.v += between(-1.6, 1.6);
    },
  );
}
