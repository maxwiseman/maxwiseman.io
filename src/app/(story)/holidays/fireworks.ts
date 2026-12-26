import { newYear, nextMidnight } from "./calendar";
import {
  between,
  clamp,
  createSparks,
  pick,
  type MakeShow,
  type Pen,
} from "./pen";
import { solid } from "./solid";
import { numerals } from "./sprites";
import { invite, onTheDay } from "./today";

type Kind = "peony" | "ring" | "willow" | "palm" | "star" | "year";
type Shell = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  kind: Kind;
  smoke: number;
  loud: boolean;
};
const gravity = 560;

function display(pen: Pen, kinds: readonly Kind[]) {
  const sparks = createSparks(pen);
  let shells: Shell[] = [];
  let year = "";
  // Aim so that the shell runs out of speed exactly where it should burst.
  function launch(x: number, y: number, kind = pick(kinds), loud = false) {
    const from = pen.floor + 10;
    const height = Math.max(90, from - y);
    const time = Math.sqrt((2 * height) / gravity);
    const start = clamp(
      x + between(-0.12, 0.12) * pen.width,
      10,
      pen.width - 10,
    );
    shells.push({
      x: start,
      y: from,
      vx: (x - start) / time,
      vy: -gravity * time,
      kind,
      smoke: 0,
      loud,
    });
  }
  function burst({ x, y, kind, loud }: Shell) {
    const reach = clamp(Math.min(pen.width, pen.height) * 0.17, 62, 175);
    const side = pen.cell;
    if (kind === "year") {
      sparks.form(numerals(year), x, y, pen.cell * 1.15, 1.5, loud);
      return;
    }
    if (kind === "star") {
      // Trace the outline of a five-pointed star, then let it expand.
      for (let i = 0; i < 80; i++) {
        const along = (i / 80) * 10,
          corner = Math.floor(along),
          t = along - corner;
        const at = (k: number) => {
          const r = k % 2 ? 0.42 : 1,
            a = (Math.PI * k) / 5 - Math.PI / 2;
          return [r * Math.cos(a), r * Math.sin(a)] as const;
        };
        const [ax, ay] = at(corner),
          [bx, by] = at(corner + 1);
        sparks.add({
          x,
          y,
          vx: (ax + (bx - ax) * t) * reach * 2.7,
          vy: (ay + (by - ay) * t) * reach * 2.7,
          drag: 2.7,
          gravity: 46,
          life: between(1.2, 1.6),
          side: side * 0.92,
          loud,
        });
      }
      return;
    }
    const n = { peony: 104, ring: 52, willow: 76, palm: 63 }[kind];
    const tilt = between(0, Math.PI),
      squash = between(0.35, 1);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 * (kind === "peony" ? 13 : 1);
      // An even spread over a sphere, seen from the front.
      const shell =
        kind === "peony"
          ? Math.sqrt(1 - (1 - (2 * (i + 0.5)) / n) ** 2)
          : kind === "willow"
            ? Math.sqrt(between(0.1, 1))
            : kind === "palm"
              ? 0.35 + (0.65 * (i % 9)) / 8
              : 1;
      const b =
        kind === "palm" ? Math.floor(i / 9) * ((Math.PI * 2) / 7) + tilt : a;
      const flat = kind === "ring" ? squash : 1;
      const px = Math.cos(b) * shell,
        py = Math.sin(b) * shell * flat;
      const turned = kind === "ring" ? tilt : 0;
      const drag = kind === "willow" ? 1.7 : 2.5;
      const speed = reach * drag * between(0.94, 1.06);
      sparks.add({
        x,
        y,
        vx: (px * Math.cos(turned) - py * Math.sin(turned)) * speed,
        vy: (py * Math.cos(turned) + px * Math.sin(turned)) * speed,
        drag,
        gravity: kind === "willow" ? 118 : kind === "palm" ? 95 : 62,
        life: kind === "willow" ? between(1.7, 2.5) : between(0.95, 1.5),
        side: side * (kind === "willow" ? 0.68 : between(0.72, 0.98)),
        loud,
      });
    }
    if (kind === "ring")
      sparks.burst(x, y, 16, reach * 1.1, { loud, gravity: 60 });
  }
  return {
    launch,
    sparks,
    set year(value: number) {
      year = String(value);
    },
    frame(dt: number) {
      for (const shell of shells) {
        shell.vy += gravity * dt;
        shell.x += shell.vx * dt;
        shell.y += shell.vy * dt;
        shell.smoke -= dt;
        pen.square(shell.x, shell.y, pen.cell * 0.95, shell.loud);
        if (shell.smoke < 0) {
          shell.smoke = 0.022;
          sparks.add({
            x: shell.x + between(-1.5, 1.5),
            y: shell.y + 6,
            vy: between(10, 50),
            gravity: 40,
            side: pen.cell * between(0.3, 0.6),
            life: between(0.25, 0.55),
            loud: shell.loud,
          });
        }
        if (shell.vy >= -14) burst(shell);
      }
      shells = shells.filter((shell) => shell.vy < -14);
      sparks.frame(dt);
    },
  };
}

export const independence: MakeShow = (pen) => {
  const kinds = ["peony", "star", "palm", "ring", "star", "willow"] as const;
  const sky = display(pen, kinds);
  let wait = 0.5,
    finale = 0,
    shots = 0;
  return {
    frame(dt) {
      wait -= dt;
      if (finale > 0) {
        finale -= dt;
        if (wait < 0) {
          wait = between(0.09, 0.24);
          sky.launch(
            between(0.06, 0.94) * pen.width,
            between(0.08, 0.5) * pen.height,
            undefined,
            true,
          );
          // End on three large stars.
          if (finale <= 0)
            for (const x of [0.22, 0.5, 0.78])
              sky.launch(x * pen.width, pen.height * 0.26, "star", true);
        }
      } else if (wait < 0) {
        const { x, y } = pen.clearing();
        sky.launch(x, y);
        wait = between(1.5, 3.4) * (++shots > 8 ? 1.7 : 1);
      }
      sky.frame(dt);
    },
    tap: (x, y) => sky.launch(x, y),
    surprise() {
      finale = 4.4;
      wait = 0;
    },
  };
};

export const newYears: MakeShow = (pen) => {
  const kinds = ["peony", "willow", "ring", "peony", "palm"] as const;
  const sky = display(pen, kinds);
  let wait = 0.5,
    shots = 0,
    deadline = Infinity,
    shown = -1,
    finale = 0,
    toast = 0;
  const coming = () => (sky.year = newYear(new Date()));
  coming();

  // On December 31, the last ten seconds count down on everyone’s own clock.
  function watchClock() {
    const now = new Date();
    if (deadline < Infinity || now.getMonth() !== 11 || now.getDate() !== 31)
      return;
    const midnight = nextMidnight(now).getTime();
    if (onTheDay() && midnight - now.getTime() <= 10_000) deadline = midnight;
  }
  function count() {
    const left = Math.ceil((deadline - Date.now()) / 1000);
    if (left === shown) return;
    shown = left;
    if (left > 0) {
      // The model itself becomes the number. Elsewhere, squares gather in
      // the margin instead.
      if (!invite(solid(numerals(left)))) {
        const { x, y } = pen.clearing(0.2, 0.5);
        sky.sparks.form(numerals(left), x, y, pen.cell * 2.6, 0.2, true);
      }
      return;
    }
    // Midnight has passed if this was the real thing.
    const now = new Date();
    const year = now.getMonth() === 0 ? now.getFullYear() : newYear(now);
    sky.year = year;
    deadline = Infinity;
    shown = -1;
    finale = 6.5;
    toast = 6;
    wait = 0;
    if (!invite(solid(numerals(year)))) {
      const x = pen.width / 2;
      sky.sparks.form(
        numerals(year),
        x,
        pen.height * 0.4,
        pen.cell * 2.4,
        3.4,
        true,
      );
    }
  }
  return {
    frame(dt) {
      watchClock();
      if (deadline < Infinity) count();
      else {
        wait -= dt;
        if (finale > 0) {
          finale -= dt;
          if (wait < 0) {
            wait = between(0.12, 0.34);
            sky.launch(
              between(0.05, 0.95) * pen.width,
              between(0.07, 0.46) * pen.height,
              undefined,
              true,
            );
          }
        } else if (wait < 0) {
          const { x, y } = pen.clearing();
          // The second shell of the visit opens into the year.
          sky.launch(x, y, shots % 9 === 1 ? "year" : undefined);
          wait = between(1.7, 3.6) * (++shots > 8 ? 1.7 : 1);
        }
        if (toast > 0) {
          toast -= dt;
          if (toast <= 0) invite();
        }
      }
      sky.frame(dt);
    },
    tap: (x, y) => sky.launch(x, y),
    surprise() {
      if (deadline < Infinity || toast > 0) return;
      deadline = Date.now() + 10_000;
    },
    stop: () => void invite(),
  };
};
