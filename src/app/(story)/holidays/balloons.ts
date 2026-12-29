import { between, clamp, createSparks, pick, type MakeShow } from "./pen";
import { solid } from "./solid";
import {
  balloon,
  bigPresent,
  cupcake,
  football,
  microchip,
  notebook,
  present,
  rocketShip,
} from "./sprites";
import { invite } from "./today";

type Balloon = {
  x: number;
  y: number;
  vx: number;
  pitch: number;
  rise: number;
  phase: number;
  // Seconds since it was blown up.
  age: number;
  carries: boolean;
};
type Parcel = { x: number; y: number; vx: number; vy: number; rest: number };

const knots = 8; // squares in a string
const contents = [rocketShip, notebook, microchip, cupcake, football];

export const birthday: MakeShow = (pen) => {
  const sparks = createSparks(pen);
  let balloons: Balloon[] = [],
    parcels: Parcel[] = [];
  let rush = 0,
    visit = 0,
    volley = Infinity,
    volleys = 0,
    opened = Math.floor(between(0, contents.length));

  const release = (y: number, hurry = 1): Balloon => ({
    x: between(0.03, 0.97) * pen.width,
    y,
    vx: 0,
    pitch: pen.small * pick([0.95, 1.2, 1.2, 1.5]),
    rise: between(20, 42) * hurry,
    phase: between(0, 6.28),
    age: 9,
    carries: Math.random() < 0.3,
  });
  const touching = (x: number, y: number) =>
    balloons.find(
      (b) =>
        Math.hypot((b.x - x) / 5.5, (b.y - y) / 7) < Math.max(3.6, b.pitch),
    );
  // A string trails behind its balloon. Its last knot holds the present.
  const string = (b: Balloon, i: number) => ({
    x:
      b.x +
      i * b.pitch * 0.34 * Math.sin(b.age * 1.7 + b.phase - i * 0.55) -
      b.vx * i * 0.013,
    y: b.y + (7.6 + i * 1.7) * b.pitch,
  });

  function float(dt: number) {
    const { pointer } = pen;
    const target = Math.round(clamp((pen.width * pen.height) / 105000, 4, 12));
    if (!balloons.length && !rush)
      for (let i = 0; i < target; i++)
        balloons.push(release(between(0.08, 1.1) * pen.height));
    while (balloons.length < target)
      balloons.push(release(pen.height + between(50, 220)));
    if (rush > 0) {
      rush = Math.max(0, rush - dt);
      if (Math.random() < dt * 26)
        balloons.push(release(pen.height + 50, between(5, 10)));
    }
    for (const b of balloons) {
      b.age += dt;
      const dx = b.x - pointer.x;
      const d = Math.hypot(dx, b.y - pointer.y);
      // They drift aside, though never faster than you can pop them.
      if (d < 120) b.vx += (dx / (d || 1)) * (120 - d) * dt * 1.8;
      b.vx *= Math.exp(-dt * 1.4);
      b.x += (b.vx + 8 * Math.sin(b.age * 0.8 + b.phase)) * dt;
      // Someone has to blow it up before it can leave.
      const full = clamp(b.age / 0.65);
      const size = full < 1 ? 1 - (1 - full) ** 3 * Math.cos(full * 9) : 1;
      b.y -= b.rise * full * dt + pen.scrolled * 0.6;
      const angle = clamp(
        0.1 * Math.sin(b.age * 0.8 + b.phase + 1) + b.vx * 0.003,
        -0.5,
        0.5,
      );
      if (full === 1) {
        for (let i = 0; i < knots; i++) {
          const { x, y } = string(b, i);
          pen.square(x, y, b.pitch * 0.55);
        }
        if (b.carries) {
          const { x, y } = string(b, knots);
          pen.draw(present, x, y + 2.4 * b.pitch, b.pitch, {
            angle: -angle * 0.6,
          });
        }
      }
      pen.draw(balloon, b.x, b.y, b.pitch, { angle, size });
    }
    balloons = balloons.filter(
      (b) =>
        b.y > -34 * b.pitch &&
        b.y < pen.height + 500 &&
        Math.abs(b.x - pen.width / 2) < pen.width / 2 + 60,
    );
  }
  function pop(b: Balloon) {
    balloons = balloons.filter((other) => other !== b);
    sparks.burst(b.x, b.y, 30, 260, { gravity: 340 });
    for (const other of balloons) {
      const dx = other.x - b.x;
      const d = Math.hypot(dx, other.y - b.y);
      if (d < 220) other.vx += ((dx || 1) / (d || 1)) * (220 - d) * 0.7;
    }
    if (!b.carries) return;
    const { x, y } = string(b, knots);
    parcels.push({ x, y, vx: b.vx, vy: -60, rest: 0 });
  }
  function drop(dt: number) {
    const p = pen.small * 1.3;
    for (const parcel of parcels) {
      const floor = pen.floor - 3.6 * p;
      parcel.vy += 900 * dt;
      parcel.x += parcel.vx * dt;
      parcel.y += parcel.vy * dt - (pen.home ? 0 : pen.scrolled);
      if (parcel.y > floor) {
        parcel.y = floor;
        parcel.vy *= -0.38;
        parcel.vx *= 0.5;
        if (Math.abs(parcel.vy) < 60) parcel.vy = 0;
      }
      if (!parcel.vy || parcel.rest) parcel.rest += dt;
      const { x, y, rest } = parcel;
      // It rattles before it opens.
      const rattle = rest > 0.25 ? 0.12 * Math.sin(rest * 46) : 0;
      if (rest < 0.8) pen.draw(present, x, y, p, { angle: rattle });
      else {
        const art = contents[opened++ % contents.length]!;
        const up = (art.length / 2 + 4) * pen.small * 1.5;
        sparks.burst(x, y, 16, 180, { gravity: 420 });
        sparks.form(art, x, y - up, pen.small * 1.5, 1.7);
      }
    }
    parcels = parcels.filter(({ rest }) => rest < 0.8);
  }
  // A confetti cannon in each bottom corner.
  function fire() {
    const force = Math.sqrt(pen.height) * 42;
    for (const side of [-1, 1])
      for (let i = 0; i < 90; i++) {
        const a = between(0.16, 0.85),
          v = force * between(0.35, 1);
        sparks.add({
          x: side < 0 ? -4 : pen.width + 4,
          y: pen.height + 4,
          vx: -side * v * Math.sin(a) * clamp(pen.width / 900, 0.45, 1),
          vy: -v * Math.cos(a),
          gravity: 760,
          drag: 0.9,
          life: between(1.6, 2.8),
          side: pen.cell * between(0.45, 1),
          loud: true,
        });
      }
  }

  return {
    frame(dt) {
      float(dt);
      drop(dt);
      volley -= dt;
      if (volley <= 0) {
        fire();
        volleys--;
        volley = volleys > 0 ? 0.75 : Infinity;
      }
      if (visit > 0) {
        visit -= dt;
        if (visit <= 0) invite();
      }
      sparks.frame(dt);
    },
    catches: (x, y) => !!touching(x, y),
    tap(x, y) {
      const caught = touching(x, y);
      if (caught) return pop(caught);
      if (balloons.length > 40) return;
      balloons.push({
        ...release(y),
        x,
        pitch: pen.small * between(1.4, 2),
        rise: between(45, 70),
        age: 0,
        carries: false,
      });
    },
    surprise() {
      rush = 2.6;
      visit = 3.8;
      volleys = 3;
      volley = 0.25;
      // The model wraps itself up, then thinks better of it.
      invite(solid(bigPresent));
    },
    stop: () => void invite(),
  };
};
