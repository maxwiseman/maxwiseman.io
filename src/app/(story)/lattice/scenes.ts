import { browser, flashcards } from "./web";
import { rocketry } from "./rocketry";
import { portrait } from "./portrait";
import { laptop } from "./laptop";
import { chip } from "./chip";
import { tower } from "./tower";
import type { Camera, Mesh } from "./mesh";
import type { Toy } from "./toy";

export type Scene = Camera & {
  build: () => Mesh;
  maxRotation?: number;
  // A model that moves its own vertices and answers the pointer. `build`
  // gives the same model at rest.
  toy?: () => Toy;
  spins?: boolean;
  // Dragging does nothing to this one.
  fixed?: boolean;
};

export const laptopScene = {
  build: laptop,
  yaw: -0.48,
  pitch: 0.54,
  x: 500,
  y: 560,
  scale: 0.96,
};
export const towerScene = {
  build: tower,
  yaw: 0.73,
  pitch: 0.31,
  x: 500,
  y: 483,
  scale: 0.965,
};

export const scenes: readonly Scene[] = [
  // The portrait is a shallow relief. Keep the camera near its original view.
  {
    build: portrait,
    maxRotation: 6,
    yaw: 0,
    pitch: 0,
    x: 500,
    y: 500,
    scale: 1,
  },
  {
    build: chip,
    yaw: -0.46,
    pitch: 0.46,
    x: 490,
    y: 512,
    scale: 1,
  },
  laptopScene,
  towerScene,
  {
    build: browser,
    yaw: -0.47,
    pitch: 0.34,
    x: 496,
    y: 445,
    scale: 0.91,
  },
  {
    build: flashcards,
    yaw: -0.64,
    pitch: 0.4,
    x: 490,
    y: 505,
    scale: 0.94,
  },
  {
    build: rocketry,
    yaw: 0.31,
    pitch: 0.17,
    x: 455,
    y: 508,
    scale: 0.955,
  },
];
