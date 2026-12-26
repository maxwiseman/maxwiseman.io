import { between, clamp, createSparks, enlarge, type MakeShow } from "./pen";
import { coin, luckyClover, shamrock } from "./sprites";

type Clover = {
  x: number;
  y: number;
  vx: number;
  fall: number;
  angle: number;
  spin: number;
  phase: number;
  pitch: number;
};
type Coin = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  spin: number;
  age: number;
  life: number;
};

export const stPatricks: MakeShow = (pen) => {
  const sparks = createSparks(pen);
  const clovers: Clover[] = [];
  let coins: Coin[] = [];
  let clock = 0,
    pour = 0,
    lucky: Clover | undefined,
    nextLucky = 3;

  const clover = (y: number): Clover => ({
    x: between(0.02, 0.98) * pen.width,
    y,
    vx: 0,
    fall: between(18, 40),
    angle: between(0, 6.28),
    spin: between(0.2, 0.8) * (Math.random() < 0.5 ? -1 : 1),
    phase: between(0, 6.28),
    pitch: pen.small * between(1.05, 1.6),
  });
  function drift(c: Clover, dt: number) {
    const { pointer } = pen;
    const d = Math.hypot(c.x - pointer.x, c.y - pointer.y);
    if (d < 130 && c !== lucky) c.vx += pointer.vx * (1 - d / 130) ** 2 * 0.09;
    c.vx *= Math.exp(-dt * 1.3);
    c.x += (c.vx + 15 * Math.sin(clock * 0.7 + c.phase)) * dt;
    c.y += c.fall * dt - pen.scrolled * 0.6;
    c.angle += c.spin * dt;
  }
  const lost = (c: Clover) => c.y > pen.height + 40 || c.y < -160;
  const onLucky = (x: number, y: number) =>
    !!lucky && Math.hypot(lucky.x - x, lucky.y - y) < 34;
  function mint(x: number, y: number, up: number) {
    coins.push({
      x,
      y,
      vx: between(-230, 230),
      vy: -between(0.45, 1) * up,
      spin: between(0, 6.28),
      age: 0,
      life: between(2.6, 4),
    });
  }

  return {
    frame(dt) {
      clock += dt;
      const target = Math.round(clamp((pen.width * pen.height) / 92000, 5, 14));
      while (clovers.length < target)
        clovers.push(clover(between(-0.05, 1) * pen.height));
      clovers.length = target;
      for (const c of clovers) {
        drift(c, dt);
        if (lost(c)) Object.assign(c, clover(-30));
        pen.draw(shamrock, c.x, c.y, c.pitch, {
          angle: c.angle,
          turn: 0.72 + 0.28 * Math.cos(clock * 1.1 + c.phase),
        });
      }
      // There is one with four leaves. It is worth finding.
      nextLucky -= dt;
      if (!lucky && nextLucky < 0) {
        lucky = clover(-30);
        lucky.x = between(0.06, 0.94) * pen.width;
        lucky.spin = 0.35;
        lucky.fall = 26;
        lucky.pitch = pen.small * 1.45;
      }
      if (lucky) {
        drift(lucky, dt);
        const { pointer } = pen;
        const wink = onLucky(pointer.x, pointer.y) ? 1.22 : 1;
        pen.draw(luckyClover, lucky.x, lucky.y, lucky.pitch, {
          angle: Math.sin(lucky.angle * 2) * 0.35,
          size: wink * (1 + 0.05 * Math.sin(clock * 5)),
        });
        if (lost(lucky)) {
          lucky = undefined;
          nextLucky = between(4, 9);
        }
      }
      if (pour > 0) {
        pour -= dt;
        for (let n = dt * 52 + Math.random(); n >= 1; n--)
          mint(between(0.05, 0.95) * pen.width, -20, -60);
      }
      const pitch = pen.small;
      for (const c of coins) {
        c.age += dt;
        c.vy += 1050 * dt;
        c.x += c.vx * dt;
        c.y += c.vy * dt;
        c.spin += dt * (4 + Math.abs(c.vx) * 0.03);
        const floor = pen.floor - 4 * pitch;
        if (c.y > floor && c.vy > 0) {
          c.y = floor;
          c.vy *= -0.52;
          c.vx *= 0.7;
          if (c.vy > -70) c.vy = 0;
        }
        pen.draw(coin, c.x, c.y, pitch, {
          turn: Math.cos(c.spin),
          size: 1 - clamp((c.age - c.life) / 0.35),
          loud: true,
        });
      }
      coins = coins.filter((c) => c.age < c.life + 0.35);
      sparks.frame(dt);
    },
    catches: onLucky,
    tap(x, y) {
      if (lucky && onLucky(x, y)) {
        sparks.form(
          enlarge(luckyClover, 2),
          lucky.x,
          lucky.y,
          pen.cell * 0.8,
          1.3,
        );
        for (let i = 0; i < 44; i++) mint(lucky.x, lucky.y, 640);
        lucky = undefined;
        nextLucky = between(7, 14);
      } else sparks.form(shamrock, x, y, pen.cell * 1.1, 0.7);
    },
    surprise() {
      pour = 2.2;
    },
  };
};
