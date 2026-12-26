import { tau } from "../../lattice/mesh";
import { newYear } from "../calendar";
import { numerals } from "../sprites";
import { blocksOf } from "./lettering";
import {
  ball,
  between,
  block,
  ease,
  flecks,
  place,
  puppet,
  reach,
  spring,
  tube,
  turned,
  unit,
  within,
  type V3,
} from "../../lattice/kit";

const radius = 234;
// Split an icosahedron for the crystal triangles of the ball.
function facets() {
  const g = (1 + Math.sqrt(5)) / 2;
  const p = (
    [
      [-1, g, 0],
      [1, g, 0],
      [-1, -g, 0],
      [1, -g, 0],
      [0, -1, g],
      [0, 1, g],
      [0, -1, -g],
      [0, 1, -g],
      [g, 0, -1],
      [g, 0, 1],
      [-g, 0, -1],
      [-g, 0, 1],
    ] as V3[]
  ).map(unit);
  const faces = [
    [0, 11, 5],
    [0, 5, 1],
    [0, 1, 7],
    [0, 7, 10],
    [0, 10, 11],
    [1, 5, 9],
    [5, 11, 4],
    [11, 10, 2],
    [10, 7, 6],
    [7, 1, 8],
    [3, 9, 4],
    [3, 4, 2],
    [3, 2, 6],
    [3, 6, 8],
    [3, 8, 9],
    [4, 9, 5],
    [2, 4, 11],
    [6, 2, 10],
    [8, 6, 7],
    [9, 8, 1],
  ].map((f) => f.map((i) => p[i]!) as [V3, V3, V3]);
  // Cut every side of a face in three.
  const parts = 3;
  return faces.flatMap(([a, b, c]) => {
    const at = (i: number, j: number) =>
      unit(
        [0, 1, 2].map(
          (k) => a[k]! + ((b[k]! - a[k]!) * i + (c[k]! - a[k]!) * j) / parts,
        ) as V3,
      );
    const cut: [V3, V3, V3][] = [];
    for (let i = 0; i < parts; i++)
      for (let j = 0; j < parts - i; j++) {
        cut.push([at(i, j), at(i + 1, j), at(i, j + 1)]);
        if (i + j < parts - 1)
          cut.push([at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)]);
      }
    return cut;
  });
}

export function orb() {
  const doll = puppet();
  const panes = facets();
  const centers = panes.map(([a, b, c]) =>
    unit([a[0] + b[0] + c[0], a[1] + b[1] + c[1], a[2] + b[2] + c[2]]),
  );
  const core = doll.part((m) => ball(m, [0, 0, 0], radius - 16, 0, 16, 32), {
    light: 0,
    rim: 0.6,
  });
  const crystal = doll.part(
    (m) => {
      panes.forEach((corners, i) => {
        const [cx, cy, cz] = centers[i]!;
        const first = m.vertices.length / 4;
        for (const [x, y, z] of corners) {
          // A narrow gap separates each pane from the next.
          const inset = (a: number, b: number) => (b + (a - b) * 0.9) * radius;
          m.vertices.push(inset(x, cx), inset(y, cy), inset(z, cz), 0.5);
          m.joints.push(0, 0, 0, 0);
        }
        m.triangles.push(first, first + 1, first + 2);
      });
    },
    { light: 0, rim: 0 },
  );
  const mast = doll.part(
    (m) => {
      tube(
        m,
        [
          [0, -480, 0, 13],
          [0, -100, 0, 13],
          [0, 262, 0, 13],
        ],
        0.7,
        10,
        4,
      );
      turned(
        m,
        [
          [-496, 0, 0.9],
          [-494, 20, 0.9],
          [-476, 20, 0.9],
          [-474, 0, 0.9],
        ],
        [0, 0, 0],
        14,
      );
    },
    { light: 0.6, rim: 0.2 },
  );
  const collars = doll.part(
    (m) => {
      for (const s of [-1, 1])
        turned(
          m,
          [
            [s * (radius - 6), 0, 0.92],
            [s * (radius - 6), 54, 0.92],
            [s * (radius + 14), 44, 0.92],
            [s * (radius + 22), 26, 0.92],
            [s * (radius + 22), 0, 0.92],
          ],
          [0, 0, 0],
          20,
        );
    },
    { light: 0.4, rim: 0 },
  );
  // The year underneath is the one that’s about to start, or just did.
  const year = String(newYear(new Date()));
  const side = 26,
    step = 6 * side;
  const digits = [...year].map((digit, i) =>
    doll.part(
      (m) =>
        blocksOf(
          m,
          numerals(digit),
          [(i - (year.length - 1) / 2) * step, 0, 0],
          side,
          40,
          0.86,
        ),
      { light: 0.95, rim: 0 },
    ),
  );
  const hops = digits.map(() => spring(170, 8));
  const sparks = flecks(
    Array.from({ length: 34 }, () =>
      doll.part((m) => block(m, [0, 0, 0], [22, 22, 22], 0.9), {
        light: 0.2,
        rim: 0,
      }),
    ),
  );

  const lamp = { x: spring(30, 9), y: spring(30, 9) };
  const swing = spring(60, 5);
  const glow = new Float32Array(panes.length);
  let since = 99,
    turn = 0,
    rate = 0.5,
    y = -186,
    speed = 0,
    before = 0,
    landed = false;
  const rest = -186,
    floor = 62;

  return doll.toy(
    (input) => {
      const { dt, time, active, view, spin } = input;
      since += dt;
      // Dragging spins the ball itself. It keeps some of that speed.
      rate += reach((spin - before) / (dt || 1), 14) * dt * 5;
      turn += spin - before;
      before = spin;
      rate +=
        ((input.time ? 0.5 : 0) + (since < 2 ? 5 : 0) - rate) *
        (1 - Math.exp(-dt * 1.5));
      turn += rate * dt;
      if (since < 0.62) {
        // Wind up to the top of the mast.
        y += (rest - 74 - y) * (1 - Math.exp(-dt * 9));
        speed = 0;
        landed = false;
      } else if (since < 3) {
        speed += 2300 * dt;
        y += speed * dt;
        if (y > floor && speed > 0) {
          if (!landed) {
            landed = true;
            hops.forEach((hop) => (hop.v = -between(520, 860)));
            for (let i = 0; i < 34; i++) {
              const a = (tau * i) / 34 + between(-0.1, 0.1);
              const v = between(260, 620);
              sparks.emit(
                [
                  Math.cos(a) * 170,
                  floor + Math.sin(a) * 120,
                  between(60, 160),
                ],
                [Math.cos(a) * v, Math.sin(a) * v - 180, between(-60, 160)],
                between(0.8, 1.6),
                between(0.6, 1.3),
              );
            }
          }
          y = floor;
          speed *= -0.42;
          if (Math.abs(speed) < 60) speed = 0;
        }
      } else {
        speed = 0;
        y += (rest - y) * (1 - Math.exp(-dt * 3));
      }
      // The pointer is a lamp. Its light slides over the panes.
      lamp.x.to(
        active ? reach(input.x / 420) : 0.55 * Math.sin(time * 0.6),
        dt,
      );
      lamp.y.to(
        active
          ? reach((input.y - y) / 420)
          : -0.4 + 0.3 * Math.sin(time * 0.43),
        dt,
      );
      swing.to(active ? reach(input.vx * 0.00004, 0.05) : 0, dt);
      const beam = unit([lamp.x.x * 1.2, lamp.y.x * 1.2, 0.85]);
      const place0 = place([0, y, 0]);
      const spun = within(place0, place([0, 0, 0], { yaw: turn, roll: 0.09 }));
      core.at = place0;
      collars.at = place0;
      crystal.at = spun;
      // Light each pane by its own angle, and let a few twinkle.
      const [cy, sy] = [Math.cos(view[0]), Math.sin(view[0])];
      centers.forEach(([a, b, c], i) => {
        const nx = spun[0]! * a + spun[1]! * b + spun[2]! * c,
          ny = spun[4]! * a + spun[5]! * b + spun[6]! * c,
          nz = spun[8]! * a + spun[9]! * b + spun[10]! * c;
        const ex = nx * cy + nz * sy,
          ez = nz * cy - nx * sy;
        const hit = Math.max(0, ex * beam[0] + ny * beam[1] + ez * beam[2]);
        const wink = Math.max(0, Math.sin(time * 2.7 + i * 2.399)) ** 22;
        const party =
          since < 2.4 ? 0.5 * Math.max(0, Math.sin(since * 17 + i * 1.3)) : 0;
        const jitter = Math.sin(i * 12.9);
        glow[i] = 0.27 + jitter * 0.13 + 0.85 * hit ** 6 + 0.55 * wink + party;
      });
      crystal.warp = (at, n) => {
        at[3] = Math.min(1, glow[Math.floor(n / 3)]!);
      };
      mast.at = place([0, 0, 0]);
      digits.forEach((digit, i) => {
        const hop = hops[i]!;
        hop.to(0, dt);
        if (hop.x > 0) {
          hop.x = 0;
          hop.v *= -0.3;
        }
        const near = active
          ? 1 -
            ease(Math.hypot(input.x - (i - 1.5) * step, input.y - 372) / 130)
          : 0;
        const lift = Math.min(0, hop.x) - 26 * near;
        digit.at = place(
          [0, 372 + lift + 3 * Math.sin(time * 1.6 + i * 0.9), 0],
          {
            yaw: 0.3 * near * Math.sin(time * 5),
            pitch: hop.x < -1 ? tau * ease((since - 0.7 - i * 0.05) / 0.75) : 0,
          },
          [(i - 1.5) * step, 0, 0],
        );
      });
      sparks.frame(dt, { gravity: 380, drag: 1.1 });
    },
    () => {
      if (since > 2.6) since = 0;
    },
  );
}
