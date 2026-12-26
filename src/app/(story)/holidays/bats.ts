import { between, clamp, createSparks, type MakeShow } from "./pen";
import { batFlight, batRoost } from "./sprites";

type Bat = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  heading: number;
  // A perch is measured from the top of the page, so it scrolls away.
  perch?: number;
  asleep: boolean;
  // Time left before a flying bat looks for a perch.
  awake: number;
  beat: number;
  size: number;
};
const wings = [0, 1, 2, 1] as const;

export const halloween: MakeShow = (pen) => {
  const sparks = createSparks(pen);
  const colony: Bat[] = [];
  let swarm: (Bat & { delay: number })[] = [];
  let restless = 7;

  const bat = (x: number, y: number): Bat => ({
    x,
    y,
    vx: 0,
    vy: 0,
    heading: between(0, 6.28),
    asleep: false,
    awake: between(0.3, 2.6),
    beat: between(0, 4),
    size: between(0.85, 1.1),
  });
  function startle(b: Bat, x: number) {
    if (!b.asleep) return;
    b.asleep = false;
    b.perch = undefined;
    b.awake = between(3.2, 6.5);
    b.vx = (b.x < x ? -1 : 1) * between(60, 190);
    b.vy = between(120, 210);
    b.heading = Math.atan2(b.vy, b.vx);
  }
  // Hang only where there is a gap in the header and nobody else.
  function findPerch(self: Bat) {
    const pitch = pen.small * 1.05;
    for (let tries = 0; tries < 14; tries++) {
      const x = between(0.03, 0.97) * pen.width;
      const clear = [2, 6, 11, 15].every(
        (row) =>
          pen.quiet(x - 5 * pitch, row * pitch) > 0.97 &&
          pen.quiet(x + 5 * pitch, row * pitch) > 0.97,
      );
      const taken = colony.some(
        (b) =>
          b !== self && b.perch !== undefined && Math.abs(b.perch - x) < 40,
      );
      if (clear && !taken && Math.abs(x - pen.pointer.x) > 170) return x;
    }
  }
  function fly(b: Bat, dt: number, speed: number) {
    b.beat += dt * (9 + Math.hypot(b.vx, b.vy) * 0.02);
    b.vx += (Math.cos(b.heading) * speed - b.vx) * Math.min(1, dt * 3.4);
    b.vy += (Math.sin(b.heading) * speed - b.vy) * Math.min(1, dt * 3.4);
    b.x += b.vx * dt;
    b.y += b.vy * dt + Math.sin(b.beat * 1.57) * 26 * dt;
  }
  function paint(b: Bat, loud = false) {
    pen.draw(
      batFlight[wings[Math.floor(b.beat) % 4]!]!,
      b.x,
      b.y,
      pen.small * 1.15,
      { angle: clamp(b.vx / 900, -0.3, 0.3), size: b.size, loud },
    );
  }

  return {
    frame(dt) {
      const { pointer, small } = pen;
      const target = Math.round(clamp(pen.width / 180, 3, 9));
      while (colony.length < target) {
        const left = Math.random() < 0.5;
        colony.push(
          bat(left ? -40 : pen.width + 40, between(0.1, 0.5) * pen.height),
        );
      }
      colony.length = target;
      const scroll = pen.home ? 0 : window.scrollY;

      restless -= dt;
      if (restless < 0) {
        restless = between(6, 13);
        const sleeper = colony.filter((b) => b.asleep)[0];
        if (sleeper) startle(sleeper, sleeper.x + between(-1, 1));
      }
      for (const b of colony) {
        const near = Math.hypot(b.x - pointer.x, b.y - pointer.y);
        if (b.asleep) {
          b.y = 5.5 * small - scroll;
          if (pointer.active && near < 125) {
            startle(b, pointer.x);
            // Fear spreads along the ceiling.
            for (const other of colony)
              if (Math.abs(other.x - b.x) < 190 && Math.random() < 0.6)
                startle(other, pointer.x);
          }
          const sway = Math.sin(b.beat * 0.7) * 0.07;
          b.beat += dt;
          pen.draw(batRoost, b.x + sway * 22, b.y, small, { angle: sway });
          continue;
        }
        b.awake -= dt;
        // Hang up only while the top of the page is in view.
        if (b.awake < 0 && b.perch === undefined && scroll < 60) {
          b.perch = findPerch(b);
          if (b.perch === undefined) b.awake = 1;
        }
        if (b.perch !== undefined) {
          const dx = b.perch - b.x,
            dy = 5.5 * small - scroll - b.y;
          const distance = Math.hypot(dx, dy);
          if (distance < 13) {
            b.asleep = true;
            b.x = b.perch;
            b.beat = between(0, 6);
            continue;
          }
          b.heading = Math.atan2(dy, dx);
          fly(b, dt, clamp(distance * 2.2, 90, 230));
        } else {
          b.heading += between(-7, 7) * dt;
          const margin = 70;
          const out =
            b.x < margin ||
            b.x > pen.width - margin ||
            b.y < margin * 0.7 ||
            b.y > pen.height * 0.72;
          if (out || near < 130) {
            const [tx, ty] =
              near < 130
                ? [2 * b.x - pointer.x, 2 * b.y - pointer.y]
                : [pen.width / 2, pen.height * 0.36];
            const turn = Math.atan2(ty - b.y, tx - b.x) - b.heading;
            b.heading +=
              Math.atan2(Math.sin(turn), Math.cos(turn)) * Math.min(1, dt * 5);
          }
          fly(b, dt, near < 130 ? 320 : 195);
        }
        paint(b);
      }
      for (const b of swarm) {
        b.delay -= dt;
        if (b.delay > 0) continue;
        b.heading += Math.sin(b.beat * 0.8 + b.size * 40) * 2.4 * dt;
        fly(b, dt, 430 * b.size);
        paint(b, true);
      }
      swarm = swarm.filter(
        (b) => b.delay > 0 || (b.y > -70 && b.x > -70 && b.x < pen.width + 70),
      );
      sparks.frame(dt);
    },
    tap(x, y) {
      for (const b of colony) startle(b, x);
      // One more bat was hiding there all along.
      const b = { ...bat(x, y), size: 0.9, delay: 0 };
      b.heading = between(-2.4, -0.7);
      swarm.push(b);
      sparks.burst(x, y, 12, 120, { gravity: 60 });
    },
    surprise() {
      const x = pen.width * (pen.home ? 0.72 : 0.5);
      for (const b of colony) startle(b, x);
      for (let i = 0; i < 64; i++) {
        const b = bat(x + between(-90, 90), pen.height + 40);
        b.heading = -Math.PI / 2 + between(-0.95, 0.6);
        b.size = between(0.6, 1.5);
        swarm.push({ ...b, delay: 1.5 * Math.random() ** 1.3 });
      }
    },
  };
};
