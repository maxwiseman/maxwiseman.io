import { live } from "../../live";
import {
  between,
  block,
  mix,
  place,
  swell,
  within,
  type Matrix,
  type Part,
  type puppet,
} from "../kit";
import { recline } from "../laptop";
import { clamp, tau } from "../mesh";
import { stroke } from "../parts";
import type { Input } from "../toy";

const rad = Math.PI / 180;
const knoxville = { latitude: 35.96, longitude: -83.92 };

// How far the sun is through the day, from -1 at sunrise to 1 at sunset, and
// how high. A low-precision almanac is good to a fraction of a square.
export function sunOver(ms: number) {
  const d = ms / 86400000 - 10957.5;
  const g = (357.529 + 0.98560028 * d) * rad;
  const l =
    (280.459 + 0.98564736 * d + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) *
    rad;
  const tilt = 23.439 * rad;
  const ascension = Math.atan2(Math.cos(tilt) * Math.sin(l), Math.cos(l));
  const declination = Math.asin(Math.sin(tilt) * Math.sin(l));
  const sidereal =
    (280.46062 + 360.98564737 * d + knoxville.longitude) * rad - ascension;
  const hour = Math.atan2(Math.sin(sidereal), Math.cos(sidereal));
  const phi = knoxville.latitude * rad;
  const half = Math.acos(-Math.tan(phi) * Math.tan(declination));
  const height = Math.asin(
    Math.sin(phi) * Math.sin(declination) +
      Math.cos(phi) * Math.cos(declination) * Math.cos(hour),
  );
  const night = Math.abs(hour) > half;
  // At night the moon takes the same path from dusk to dawn.
  const passed = (((hour - half) % tau) + tau) % tau;
  return {
    night,
    height: height / rad,
    through: night ? (2 * passed) / (tau - 2 * half) - 1 : hour / half,
  };
}
// 0 is a new moon and 0.5 is full.
export const moonPhase = (ms: number) =>
  ((((ms / 86400000 - 10962.76) / 29.530589) % 1) + 1) % 1;

const left = -312,
  right = 312,
  top = -422,
  floor = -88;
const moonSize = 7,
  crater = 11.5;

// The laptop’s wallpaper is the view from Knoxville toward the Smokies, with
// whatever is in the sky right now.
export function wallpaper(
  doll: ReturnType<typeof puppet>,
  sky: Part,
  oldSun: Part,
  ridges: Part,
) {
  const flat = { light: 0, rim: 0 };
  const square = (side: number, tall = side, ink = 0.92) =>
    doll.part((m) => block(m, [0, 0, 0], [side, tall, 0], ink), flat);
  oldSun.shown = false;
  const sun = square(70, 70, 0.9);
  const moon = doll.part((m) => {
    for (let j = 0; j < moonSize; j++)
      for (let i = 0; i < moonSize; i++)
        m.grid(1, 1, (u, v) => [
          (i - moonSize / 2 + u) * crater,
          (j - moonSize / 2 + v) * crater,
          0,
          0.9,
        ]);
  }, flat);
  moon.warp = (at, index) => {
    const cell = Math.floor(index / 4);
    const x = ((cell % moonSize) - 3) / 3.5,
      y = (Math.floor(cell / moonSize) - 3) / 3.5;
    const edge = Math.sqrt(Math.max(0, 1 - y * y));
    const phase = moonPhase(Date.now());
    const line = Math.cos(tau * phase) * edge;
    const lit =
      Math.abs(x) <= edge && (phase < 0.5 ? x > line - 0.01 : x < -line + 0.01);
    if (!lit) at[3] = 0;
  };
  const stars = Array.from({ length: 22 }, (_, i) => ({
    part: square(11),
    x: left + 20 + ((i * 197) % 584),
    y: top + 16 + ((i * 89) % 190),
    beat: 0.6 + (i % 5) * 0.23,
  }));
  const clouds = Array.from({ length: 6 }, (_, i) => {
    const wide = 128 + ((i * 53) % 70);
    const part = doll.part((m) => {
      block(m, [0, 0, 0], [wide, 30, 0], 0.5);
      block(m, [wide * 0.06, -26, 0], [wide * 0.6, 26, 0], 0.42);
      block(m, [-wide * 0.12, -48, 0], [wide * 0.3, 22, 0], 0.36);
    }, flat);
    const cloud = {
      part,
      x: between(left, right),
      y: top + 70 + ((i * 67) % 120),
      pace: 0.7 + (i % 3) * 0.25,
      size: 0,
    };
    // Clip a drifting cloud to the edges of the screen.
    part.warp = (at) => {
      at[0] = Math.min(right, Math.max(left, at[0]! * cloud.size + cloud.x));
      at[1] = Math.max(top, at[1]! * cloud.size + cloud.y);
    };
    return cloud;
  });
  const drops = Array.from({ length: 44 }, () => ({
    streak: square(8, 40),
    flake: square(12),
    x: between(left, right),
    y: between(top, floor),
    pace: between(0.8, 1.2),
  }));
  const fog = Array.from({ length: 6 }, (_, i) => {
    const strip = doll.part(
      (m) =>
        m.grid(12, 1, (u, v) => [
          left + u * (right - left),
          floor - 20 - i * 30 - v * 23,
          0,
          0.2,
        ]),
      flat,
    );
    strip.warp = (at) => {
      at[3]! *= 0.75 + 0.6 * Math.sin(at[0]! * 0.013 + drift * 0.02 + i * 2);
    };
    return strip;
  });
  const bolt = doll.part((m) => {
    const path = [
      [0, 0],
      [-26, 62],
      [8, 74],
      [-20, 138],
      [14, 150],
      [-10, 226],
    ] as const;
    for (let i = 1; i < path.length; i++) {
      const [x, y] = path[i - 1]!,
        [x2, y2] = path[i]!;
      stroke(m, x, y, x2, y2, 0, 13, 1);
    }
  }, flat);
  const panel = place([0, 116, -197], { pitch: recline });
  let drift = 0,
    strike = 3,
    boltX = 0;

  return {
    frame({ dt, time, dark }: Input, flap: Matrix, on: number) {
      const weather = live().weather;
      const { clouds: cover, rain, snow, thunder, wind } = weather ?? calm;
      const { night, through, height } = sunOver(Date.now());
      const at = (x: number, y: number, z: number, size = 1) =>
        within(flap, within(panel, place([x, y, z], { size })));

      const flash =
        thunder && time > strike ? swell(time - strike, 0, 0.03, 0.08, 0.3) : 0;
      if (thunder && time - strike > 0.5) {
        strike = time + between(3.5, 8);
        boltX = between(left + 80, right - 60);
      }
      // Night puts more ink on white paper and less on black.
      const gloom = night ? 1 : clamp(1 - height / 7) * 0.6;
      const shade = mix(1, dark ? 0.35 : 2.6, gloom) + 0.7 * cover;
      sky.ink = on * mix(shade, dark ? 4 : 0, flash);
      ridges.ink = on * (1 - 0.35 * (weather?.fog ?? 0));

      const x = mix(left + 44, right - 44, (through + 1) / 2);
      const y = -152 - 216 * Math.sqrt(clamp(1 - through * through));
      sun.shown = !night && on > 0.02;
      sun.at = at(x, y + 3 * Math.sin(time * 0.9), 3);
      sun.ink = on * (1 - 0.45 * cover);
      moon.shown = night && on > 0.02;
      moon.at = at(x, y, 3);
      moon.ink = on;
      stars.forEach(({ part, x, y, beat }, i) => {
        part.shown = night && i / stars.length > cover - 0.05;
        part.at = at(x, y, 2.5);
        part.ink = on * (0.72 + 0.28 * Math.sin(time * beat + i * 5));
      });
      drift += dt * (10 + wind * 2.2);
      clouds.forEach((cloud, i) => {
        const wanted = i < Math.round(cover * clouds.length) ? 1 : 0;
        cloud.size += (wanted - cloud.size) * (1 - Math.exp(-dt * 2.4));
        cloud.part.shown = cloud.size > 0.05;
        cloud.x += dt * (6 + wind * 1.3) * cloud.pace;
        if (cloud.x > right + 100) cloud.x = left - 100;
        cloud.part.at = at(0, 0, 3.4 + i * 0.05);
        cloud.part.ink = on * (1 + 0.6 * Math.max(rain, thunder ? 1 : 0));
      });
      drops.forEach((drop, i) => {
        const wet = i < Math.ceil(rain * drops.length),
          white = !wet && i < Math.ceil((rain + snow) * drops.length);
        const fall = wet ? 620 : 78;
        drop.y += fall * drop.pace * dt;
        drop.x += (wet ? 5 : 2.4) * wind * drop.pace * dt;
        if (white) drop.x += Math.sin(time * 1.4 + i) * 16 * dt;
        if (drop.y > floor - 22 || drop.x > right - 8) {
          drop.y = top + 20;
          drop.x = between(left - wind * 8, right);
        }
        const inside = drop.x > left + 6 && drop.x < right - 6;
        drop.streak.shown = wet && inside;
        drop.flake.shown = white && inside;
        drop.streak.at = drop.flake.at = at(drop.x, drop.y, 8);
        drop.streak.ink = drop.flake.ink = on;
      });
      const mist = weather?.fog ?? 0;
      fog.forEach((strip, i) => {
        strip.shown = i < Math.ceil(mist * fog.length);
        strip.at = at(0, 0, 7.6);
        strip.ink = on;
      });
      bolt.shown = flash > 0.05;
      bolt.at = at(boltX, top + 60, 7.8);
    },
  };
}

// The sky before anyone has looked outside.
const calm = { clouds: 0.34, rain: 0, snow: 0, thunder: false, wind: 5 };
