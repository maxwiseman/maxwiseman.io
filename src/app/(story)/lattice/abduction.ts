import { mount } from "./playback";
import { defaults } from "./settings";
import { saucer, saucerToy } from "./toys/saucer";

const scene = {
  build: saucer,
  toy: saucerToy,
  // Nothing here turns with the scroll.
  maxRotation: 0,
  yaw: -0.22,
  pitch: 0.12,
  x: 500,
  y: 526,
  scale: 0.94,
};

// A story with one chapter and no scrolling.
export const abduct = (
  root: HTMLElement,
  canvas: HTMLCanvasElement,
  interactive: (v: boolean) => void,
) =>
  mount(root, canvas, [scene], () => undefined, interactive, {
    ...defaults,
    distance: 0,
  });
