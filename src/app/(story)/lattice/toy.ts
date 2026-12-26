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
  // True while the reader drags the model sideways.
  held: boolean;
  // Seconds since the reader last touched anything.
  quiet: number;
  dark: boolean;
  // Radians of drag, before it winds back to the front.
  spin: number;
  view: readonly [yaw: number, pitch: number];
};
export type Toy = {
  mesh: Mesh;
  readonly vertices: Float32Array;
  frame(input: Input): void;
  // Without a tap, a click moves on to the next chapter.
  tap?(x: number, y: number): void;
  key?(code: string, down: boolean): void;
  // Extra turn and tilt for a trick that needs another angle.
  lean?: [yaw: number, pitch: number];
  // A toy at rest draws no frames until someone moves or it gets sleepy.
  readonly still?: boolean;
};
