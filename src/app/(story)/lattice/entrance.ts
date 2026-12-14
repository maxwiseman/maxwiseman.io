import { clamp } from "./mesh";

// Advance only on rendered frames. Mesh upload or shader compilation can
// stall the first frame, so don't let a single slow frame skip the wipe.
export function advanceEntrance(value: number, dt: number) {
  return Math.min(1, value + Math.min(50, Math.max(0, dt)) / 510);
}

// Canvas fallback for squareVertex. Vary the delay by grid cell so a
// rotating surface never changes the timing of a square.
export function cellScale(
  x: number,
  y: number,
  columns: number,
  progress: number,
) {
  if (progress >= 1) return 1;
  const id = Math.floor(y * columns) * columns + Math.floor(x * columns);
  const noise =
    (52.982 * ((0.06711056 * id + 0.00583715 * Math.floor(id / 71)) % 1)) % 1;
  const delay = 0.48 * (1 - y) + 0.14 * noise;
  const t = clamp((progress - delay) / 0.38);
  return t * t * (3 - 2 * t);
}
