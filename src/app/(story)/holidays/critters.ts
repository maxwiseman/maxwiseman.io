import { between, clamp, createSparks, pick, type MakeShow } from "./pen";
import { eggs, leaf, rabbit, turkeyPeck, turkeyWalk } from "./sprites";

type Leaf = {
  x: number;
  y: number;
  vx: number;
  fall: number;
  phase: number;
  pitch: number;
  rest: number;
};
type Turkey = {
  x: number;
  way: 1 | -1;
  mood: "stroll" | "peck" | "bolt";
  left: number;
  stride: number;
  lift: number;
  vy: number;
};

export const thanksgiving: MakeShow = (pen) => {
  const sparks = createSparks(pen);
  const leaves: Leaf[] = [];
  let clock = 0,
    turkey: Turkey | undefined,
    away = 1.6,
    stampede: (Turkey & { speed: number })[] = [];

  const falling = (y: number): Leaf => ({
    x: between(0, 1) * pen.width,
    y,
    vx: 0,
    fall: between(26, 52),
    phase: between(0, 6.28),
    pitch: pen.small * between(1, 1.5),
    rest: 0,
  });
  const enter = (way: 1 | -1): Turkey => ({
    x: way > 0 ? -40 : pen.width + 40,
    way,
    mood: "stroll",
    left: between(4, 8),
    stride: 0,
    lift: 0,
    vy: 0,
  });
  const stands = () => pen.floor - 7.5 * pen.small;
  const near = (x: number, y: number, reach: number) =>
    !!turkey &&
    pen.ground <= pen.height + 20 &&
    Math.hypot(turkey.x - x, stands() - turkey.lift - y) < reach;
  function feathers(x: number, y: number, n: number) {
    sparks.burst(x, y, n, 210, { gravity: 190, drag: 2.4 });
  }

  function autumn(dt: number) {
    const { pointer } = pen;
    const target = Math.round(clamp((pen.width * pen.height) / 98000, 5, 13));
    while (leaves.length < target)
      leaves.push(falling(between(-0.1, 0.9) * pen.height));
    leaves.length = target;
    for (const l of leaves) {
      const d = Math.hypot(l.x - pointer.x, l.y - pointer.y);
      if (d < 140) l.vx += pointer.vx * (1 - d / 140) ** 2 * 0.12;
      l.vx *= Math.exp(-dt * 1.4);
      const swing = Math.sin(clock * 1.25 + l.phase);
      const floor = pen.ground - 4 * l.pitch;
      if (l.y < floor || Math.abs(l.vx) > 90) {
        l.rest = 0;
        l.x += (l.vx + swing * 42) * dt;
        // A leaf is slowest at the end of each swing.
        l.y = Math.min(
          floor,
          l.y + l.fall * (1.25 - 0.7 * swing ** 2) * dt - pen.scrolled * 0.6,
        );
      } else {
        l.rest += dt;
        l.y = floor;
      }
      if (l.rest > 9 || l.y > pen.height + 40 || l.y < -120)
        Object.assign(l, falling(-30));
      pen.draw(leaf, l.x, l.y, l.pitch, {
        angle: (l.rest ? 1.2 : swing * 0.8) + l.phase,
        turn: l.rest ? 0.8 : Math.cos(clock * 0.9 + l.phase * 2),
        size: 1 - clamp(l.rest - 8),
      });
    }
  }
  function strut(dt: number) {
    if (!turkey) {
      away -= dt;
      if (away < 0) turkey = enter(Math.random() < 0.5 ? 1 : -1);
      return;
    }
    const t = turkey;
    const { pointer } = pen;
    if (pen.ground > pen.height + 60) return;
    if (pointer.active && near(pointer.x, pointer.y, 135)) {
      if (t.mood !== "bolt") t.vy = 130;
      t.mood = "bolt";
      t.way = pointer.x < t.x ? 1 : -1;
      t.left = 0.9;
    }
    t.left -= dt;
    if (t.left < 0) {
      if (t.mood === "stroll") {
        t.mood = "peck";
        t.left = between(1, 2.4);
      } else {
        t.mood = "stroll";
        t.left = between(3, 7);
        if (Math.random() < 0.35) t.way = t.way > 0 ? -1 : 1;
      }
    }
    const speed = { stroll: 27, peck: 0, bolt: 300 }[t.mood];
    t.x += t.way * speed * dt;
    t.stride += (speed * dt) / (t.mood === "bolt" ? 17 : 8);
    t.vy -= 900 * dt;
    t.lift = Math.max(0, t.lift + t.vy * dt);
    if (t.lift === 0) t.vy = 0;
    const pecking = t.mood === "peck" && Math.sin(clock * 9) > -0.5;
    pen.draw(
      pecking ? turkeyPeck : turkeyWalk[Math.floor(t.stride) % 2]!,
      t.x,
      stands() - t.lift,
      pen.small,
      { flip: t.way < 0 },
    );
    if (t.x < -60 || t.x > pen.width + 60) {
      turkey = undefined;
      away = between(2.5, 6);
    }
  }
  return {
    frame(dt) {
      clock += dt;
      autumn(dt);
      strut(dt);
      for (const t of stampede) {
        t.left -= dt;
        if (t.left > 0) continue;
        t.x += t.way * t.speed * dt;
        t.stride += (t.speed * dt) / 17;
        const hop = Math.abs(Math.sin(t.stride * 1.6)) * 7;
        pen.draw(
          turkeyWalk[Math.floor(t.stride) % 2]!,
          t.x,
          stands() - hop,
          pen.small * 1.12,
          { flip: t.way < 0, loud: true },
        );
        if (Math.random() < dt * 5)
          sparks.add({
            x: t.x,
            y: stands() - 12,
            vx: -t.way * between(20, 90),
            vy: -between(40, 130),
            gravity: 170,
            drag: 2,
            loud: true,
          });
      }
      stampede = stampede.filter((t) =>
        t.way > 0 ? t.x < pen.width + 60 : t.x > -60,
      );
      sparks.frame(dt);
    },
    catches: (x, y) => near(x, y, 38),
    tap(x, y) {
      if (turkey && near(x, y, 46)) {
        feathers(turkey.x, stands() - 10, 46);
        turkey.vy = 330;
        turkey.mood = "bolt";
        turkey.left = 2.4;
      } else
        for (let i = 0; i < 3; i++) {
          const l = pick(leaves);
          Object.assign(l, falling(y), { x: x + between(-18, 18) });
          l.vx = between(-150, 150);
        }
    },
    surprise() {
      const way = Math.random() < 0.5 ? 1 : -1;
      for (let i = 0; i < 17; i++)
        stampede.push({
          ...enter(way),
          mood: "bolt",
          left: i * 0.15 + between(0, 0.12),
          speed: between(330, 450) * clamp(pen.width / 1100, 0.6, 1.2),
        });
    },
  };
};

export const easter: MakeShow = (pen) => {
  const sparks = createSparks(pen);
  type Parade = { x: number; way: 1 | -1; followers: number; loud: boolean };
  let parade: Parade | undefined,
    wait = 5,
    hop = 0,
    jump = 0,
    vy = 0;
  function start(followers: number) {
    const way = Math.random() < 0.5 ? 1 : -1;
    parade = {
      way,
      followers,
      loud: followers > 0,
      x: way > 0 ? -40 : pen.width + 40,
    };
  }
  const near = (x: number, y: number) =>
    !!parade && Math.hypot(parade.x - x, pen.floor - 24 - y) < 46;
  return {
    frame(dt) {
      if (parade) {
        const p = parade;
        // Rest between hops, then cover the distance in the air.
        hop += dt * 1.9;
        const t = clamp(((hop % 1) - 0.32) / 0.68);
        const speed = clamp(pen.width / 7, 90, 210);
        if (t > 0 || jump > 0) p.x += p.way * speed * 1.35 * dt;
        vy -= 950 * dt;
        jump = Math.max(0, jump + vy * dt);
        const lift = Math.sin(Math.PI * t) * 20 + jump;
        pen.draw(
          rabbit[t > 0.04 && t < 0.96 ? 1 : 0]!,
          p.x,
          pen.floor - 7 * pen.small - lift,
          pen.small,
          { flip: p.way < 0, loud: p.loud },
        );
        for (let i = 0; i < p.followers; i++) {
          const phase = clamp((((hop - 0.16 * (i + 1)) % 1) + 1) % 1);
          pen.draw(
            eggs[i % eggs.length]!,
            p.x - p.way * (46 + i * 15 * pen.small),
            pen.floor - 7 * pen.small - Math.sin(Math.PI * phase) * 15,
            pen.small,
            { angle: Math.sin(phase * Math.PI * 2) * 0.16, loud: true },
          );
        }
        const tail = 60 + p.followers * 15 * pen.small;
        if (p.way > 0 ? p.x > pen.width + tail : p.x < -tail) {
          parade = undefined;
          wait = between(18, 34);
        }
      } else if (pen.ground <= pen.height + 20) {
        wait -= dt;
        if (wait < 0) start(0);
      }
      sparks.frame(dt);
    },
    catches: near,
    tap(x, y) {
      if (near(x, y)) {
        vy = 420;
        jump = 1;
        sparks.burst(x, y, 14, 130, { gravity: 260 });
      } else sparks.form(pick(eggs), x, y, pen.small * 1.4, 0.8);
    },
    surprise: () => start(eggs.length),
  };
};
