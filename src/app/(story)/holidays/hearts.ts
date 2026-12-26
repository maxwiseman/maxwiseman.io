import {
  between,
  clamp,
  createSparks,
  enlarge,
  pick,
  type MakeShow,
} from "./pen";
import { solid } from "./solid";
import { heart } from "./sprites";
import { invite } from "./today";

type Balloon = {
  x: number;
  y: number;
  vx: number;
  pitch: number;
  rise: number;
  phase: number;
  age: number;
};
const bump = (t: number, at: number) => Math.exp(-(((t - at) / 0.075) ** 2));
const pulse = (time: number) => {
  const t = time % 1.15;
  return bump(t, 0.1) + 0.6 * bump(t, 0.34);
};

export const valentines: MakeShow = (pen) => {
  const sparks = createSparks(pen);
  let hearts: Balloon[] = [];
  let rush = 0,
    visit = 0;

  const balloon = (y: number, hurry = 1): Balloon => ({
    x: between(0.02, 0.98) * pen.width,
    y,
    vx: 0,
    pitch: pen.cell * pick([0.5, 0.62, 0.8, 1.05]),
    rise: between(24, 50) * hurry,
    phase: between(0, 6.28),
    age: between(0, 1.15),
  });
  const touching = (x: number, y: number) =>
    hearts.find(
      (h) => Math.hypot(h.x - x, h.y - y) < Math.max(26, h.pitch * 5),
    );

  return {
    frame(dt) {
      const { pointer } = pen;
      const target = Math.round(clamp((pen.width * pen.height) / 88000, 5, 15));
      if (!hearts.length)
        for (let i = 0; i < target; i++)
          hearts.push(balloon(between(0.1, 1.1) * pen.height));
      while (hearts.length < target)
        hearts.push(balloon(pen.height + between(30, 160)));
      if (rush > 0) {
        rush -= dt;
        if (Math.random() < dt * 30)
          hearts.push(balloon(pen.height + 30, between(5, 9)));
      }
      for (const h of hearts) {
        h.age += dt;
        const d = Math.hypot(h.x - pointer.x, h.y - pointer.y);
        // Balloons drift aside, though never faster than you can catch them.
        if (d < 110)
          h.vx += ((h.x - pointer.x) / (d || 1)) * (110 - d) * dt * 2;
        h.vx *= Math.exp(-dt * 1.6);
        h.x += (h.vx + 9 * Math.sin(h.age * 0.9 + h.phase)) * dt;
        h.y -= h.rise * dt + pen.scrolled * 0.6;
        pen.draw(heart, h.x, h.y, h.pitch, {
          angle: 0.17 * Math.sin(h.age * 0.7 + h.phase),
          size: 1 + 0.15 * pulse(h.age),
        });
      }
      hearts = hearts.filter((h) => h.y > -50 && h.y < pen.height + 400);
      if (visit > 0) {
        visit -= dt;
        if (visit <= 0) invite();
      }
      sparks.frame(dt);
    },
    catches: (x, y) => !!touching(x, y),
    tap(x, y) {
      const caught = touching(x, y);
      if (caught) {
        hearts = hearts.filter((h) => h !== caught);
        sparks.burst(caught.x, caught.y, 34, 230, { gravity: 260 });
        for (let i = 0; i < 4; i++) {
          const small = balloon(caught.y, between(1.4, 2.4));
          small.x = caught.x + between(-14, 14);
          small.vx = between(-90, 90);
          small.pitch = pen.cell * 0.45;
          hearts.push(small);
        }
      } else sparks.form(enlarge(heart, 2), x, y, pen.cell * 0.9, 0.9);
    },
    surprise() {
      rush = 2.6;
      visit = 3.6;
      // The model gives its squares to one large heart, then takes them back.
      if (!invite(solid(heart))) {
        const { x, y } = pen.clearing(0.25, 0.6);
        sparks.form(enlarge(heart, 5), x, y, pen.cell * 0.95, 2, true);
      }
    },
    stop: () => void invite(),
  };
};
