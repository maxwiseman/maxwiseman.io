import type { Mesh } from "./mesh";

// What a toy can feel. The pointer is in model units around the model’s
// origin, and its speed is in units per second.
export type Input = {
  dt: number;
  // Seconds of idle time. It stops when idle motion is off in the panel.
  time: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  active: boolean;
  dark: boolean;
  // Radians of drag, before it winds back to the front.
  spin: number;
  view: readonly [yaw: number, pitch: number];
};
export type Toy = {
  mesh: Mesh;
  readonly vertices: Float32Array;
  frame(input: Input): void;
  tap(x: number, y: number): void;
};
