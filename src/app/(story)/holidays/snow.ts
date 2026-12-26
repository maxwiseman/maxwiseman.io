import { between, clamp, createSparks, type MakeShow } from "./pen";
import { present, reindeer, sleigh } from "./sprites";

type Flake = {
  x: number;
  y: number;
  // Closer flakes are larger and fall faster.
  near: number;
  phase: number;
  vx: number;
  vy: number;
};
type Parcel = { x: number; y: number; vy: number; phase: number; rest: number };

export const christmas: MakeShow = (pen) => {
  const sparks = createSparks(pen);
  const flakes: Flake[] = [];
  const start = Math.random() * 100;
  let clock = 0,
    drift = new Float32Array(0),
    flight = -1,
    dropped = 0,
    parcels: Parcel[] = [];
  const now = new Date();
  // On Christmas Eve and Christmas Day the sleigh also comes by itself.
  let expected =
    now.getMonth() === 11 && [24, 25].includes(now.getDate()) ? 24 : Infinity;

  const flake = (y: number): Flake => {
    const near = Math.random() ** 1.6;
    return {
      x: between(0, pen.width),
      y,
      near,
      phase: between(0, 7),
      vx: 0,
      vy: 24 + 62 * near,
    };
  };
  function blanket(columns: number) {
    return Float32Array.from({ length: columns }, (_, i) =>
      Math.max(
        0.15,
        1.75 +
          1.45 * Math.sin(i * 0.047 + start) +
          0.8 * Math.sin(i * 0.113 + 2 * start) +
          0.25 * Math.sin(i * 0.41),
      ),
    );
  }
  function kick(column: number, amount: number, vx: number) {
    const taken = drift[column]! * amount;
    if (taken < 0.04) return;
    drift[column]! -= taken;
    const next = column + Math.round(Math.sign(vx) * between(3, 8));
    if (next >= 0 && next < drift.length) drift[next]! += taken * 0.75;
    if (Math.random() < 0.6)
      sparks.add({
        x: (column + 0.5) * pen.cell,
        y: pen.ground - drift[column]! * pen.cell,
        vx: vx * between(0.1, 0.5),
        vy: -between(30, 60 + Math.min(150, Math.abs(vx) * 0.3)),
        gravity: 420,
        side: pen.cell * between(0.4, 0.8),
        life: between(0.4, 0.8),
      });
  }

  // A flake never outruns the cursor, so a slow sweep can’t carry it away.
  const gust = (wind: number, speed: number) =>
    wind && 6 * wind * clamp(1 - speed / (0.7 * wind));
  function snowfall(dt: number) {
    const { pointer, cell, ground } = pen;
    const target = Math.round(
      clamp((pen.width * pen.height) / 8200, 40, 190) * (pen.home ? 1 : 0.7),
    );
    while (flakes.length < target) flakes.push(flake(between(0, pen.height)));
    flakes.length = target;
    const breeze = 13 * Math.sin(clock * 0.17) + 7 * Math.sin(clock * 0.43);
    const visible = ground < pen.height + 6 * cell;
    for (const f of flakes) {
      const d = Math.hypot(f.x - pointer.x, f.y - pointer.y);
      if (d < 150) {
        const near = (1 - d / 150) ** 2 * dt;
        f.vx += gust(pointer.vx, f.vx) * near;
        f.vy += gust(pointer.vy, f.vy) * near * 0.7;
      }
      const sway = 10 * Math.sin(clock * 1.2 + f.phase);
      f.vx += (breeze * (0.5 + f.near) + sway - f.vx) * Math.min(1, dt * 1.5);
      f.vy += (24 + 62 * f.near - f.vy) * Math.min(1, dt * 1.8);
      f.x += f.vx * dt;
      f.y += f.vy * dt - pen.scrolled * (0.3 + 0.45 * f.near);
      if (f.x < -9) f.x += pen.width + 18;
      if (f.x > pen.width + 9) f.x -= pen.width + 18;
      const column = clamp(Math.floor(f.x / cell), 0, drift.length - 1);
      const top = visible ? ground - drift[column]! * cell : Infinity;
      if (f.y > top || f.y > pen.height + 9) {
        const limit = clamp((pen.height * 0.034) / cell, 2, 6);
        if (f.y < top + 24 && drift[column]! < limit)
          drift[column]! += 0.16 + 0.3 * f.near;
        Object.assign(f, flake(-9));
      } else if (f.y < -40) f.y = pen.height + 5;
      pen.square(f.x, f.y, cell * (0.3 + 0.62 * f.near));
    }
  }
  function ground(dt: number) {
    const { pointer, cell } = pen;
    const columns = Math.ceil(pen.width / cell);
    if (drift.length !== columns) drift = blanket(columns);
    if (pen.ground > pen.height + 8 * cell) return;
    // A cursor passing through works like a small plow.
    const deep = pointer.y > pen.ground - 7 * cell;
    if (pointer.active && deep && Math.abs(pointer.vx) > 40) {
      const middle = Math.floor(pointer.x / cell);
      for (let i = -3; i <= 3; i++)
        if (drift[middle + i])
          kick(middle + i, Math.min(1, dt * 11), pointer.vx);
    }
    for (let i = 0; i < columns; i++) {
      const slope = i + 1 < columns ? drift[i]! - drift[i + 1]! : 0;
      if (Math.abs(slope) > 0.8) {
        const slide = (slope - Math.sign(slope) * 0.8) * 0.25;
        drift[i]! -= slide;
        drift[i + 1]! += slide;
      }
      const height = drift[i]!;
      for (let j = 0; j < height; j++) {
        // Packed at the bottom and loose near the top.
        const loose = 0.13 * Math.abs(Math.sin(i * 12.9 + j * 78.2));
        const side = Math.min(1, height - j) * (0.93 - loose - 0.03 * j);
        pen.square(
          (i + 0.5) * cell,
          pen.ground - (j + 0.5) * cell,
          cell * side,
        );
      }
    }
  }
  function delivery(dt: number) {
    const p = pen.small;
    if (flight >= 0) {
      flight += dt;
      const team = 88 * p;
      const progress = flight / 6.4;
      const lead = -10 + (pen.width + team + 40) * progress;
      const high = (x: number) =>
        pen.height *
        (0.24 - 0.11 * Math.sin(Math.PI * clamp(x / pen.width, -0.2, 1.2)));
      const loud = true;
      for (let i = 0; i < 3; i++) {
        const x = lead - i * 20 * p;
        const step = flight * 3.4 + i * 0.37;
        pen.draw(
          reindeer[Math.floor(step * 2) % 2]!,
          x,
          high(x) + Math.sin(step * Math.PI * 2) * 1.6,
          p,
          { loud },
        );
        for (let j = 0; j < 3; j++)
          pen.square(x - (9.5 + j * 1.3) * p, high(x) + 2 * p, p * 0.5, loud);
      }
      const x = lead - 64 * p,
        y = high(x) + 1.5 * p;
      pen.draw(sleigh, x, y, p, { loud });
      if (Math.random() < dt * 46)
        sparks.add({
          x: x - 9 * p,
          y: y + between(-2, 7) * p,
          vx: between(-30, 20),
          vy: between(-8, 16),
          gravity: 26,
          side: pen.cell * between(0.35, 0.75),
          life: between(0.7, 1.6),
          loud,
        });
      if (dropped < 4 && x > pen.width * (0.14 + dropped * 0.23)) {
        dropped++;
        parcels.push({ x, y, vy: 20, phase: between(0, 6), rest: 0 });
      }
      if (progress > 1) flight = -1;
    }
    for (const parcel of parcels) {
      const floor = pen.floor - 3.5 * p;
      parcel.vy = Math.min(150, parcel.vy + 130 * dt);
      parcel.y += parcel.vy * dt;
      if (parcel.y >= floor) {
        parcel.y = floor;
        parcel.rest += dt;
      }
      const sway = parcel.rest ? 0 : Math.sin(clock * 3 + parcel.phase);
      pen.draw(present, parcel.x + sway * 9, parcel.y, p * 1.15, {
        angle: sway * 0.22,
        size: 1 - clamp((parcel.rest - 3.2) / 0.4),
        loud: true,
      });
    }
    parcels = parcels.filter((parcel) => parcel.rest < 3.6);
  }
  function surprise() {
    if (flight >= 0) return;
    flight = dropped = 0;
  }

  return {
    frame(dt) {
      clock += dt;
      if (clock > expected) {
        expected = Infinity;
        surprise();
      }
      ground(dt);
      snowfall(dt);
      sparks.frame(dt);
      delivery(dt);
    },
    tap(x, y) {
      // Snowballs burst where they land.
      sparks.burst(x, y, 26, 190, { gravity: 330 });
      const middle = Math.floor(x / pen.cell);
      if (y > pen.ground - 9 * pen.cell)
        for (let i = -4; i <= 4; i++)
          if (drift[middle + i]) kick(middle + i, 0.8, i * 40 || 30);
    },
    surprise,
  };
};
