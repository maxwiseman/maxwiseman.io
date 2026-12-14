import { archiveModels } from "./archive";
import { antenna } from "./ascent";
import { calendar } from "./canvas";
import { scope } from "./glass";
import { newspaper } from "./overture";
import { steering } from "./driving";
import { buzzer } from "./science";
import { slate } from "./quotes";

export const models = {
  "canvas-v5": {
    build: calendar,
    yaw: -0.49,
    pitch: 0.29,
    x: 500,
    y: 511,
    scale: 1.03,
    subject: "A wire-bound desk calendar",
  },
  ascent: {
    build: antenna,
    yaw: 0.78,
    pitch: 0.1,
    x: 510,
    y: 518,
    scale: 0.96,
    subject: "A parabolic telemetry antenna",
  },
  "glass-operator": {
    build: scope,
    yaw: -0.56,
    pitch: 0.37,
    x: 500,
    y: 477,
    scale: 0.965,
    subject: "An oscilloscope with a signal trace",
  },
  overture: {
    build: newspaper,
    yaw: 0.39,
    pitch: 0.27,
    x: 500,
    y: 487,
    scale: 1.03,
    subject: "An open newspaper with a planet on its cover",
  },
  "driving-simulator": {
    build: steering,
    yaw: -0.41,
    pitch: 0.17,
    x: 472,
    y: 470,
    scale: 0.965,
    subject: "A steering wheel and instrument cluster",
  },
  "science-bowl": {
    build: buzzer,
    yaw: 0.56,
    pitch: 0.48,
    x: 465,
    y: 504,
    scale: 1,
    subject: "A quiz buzzer with a score light",
  },
  "quotes-v2": {
    build: slate,
    yaw: -0.42,
    pitch: 0.21,
    x: 500,
    y: 541,
    scale: 1,
    subject: "A film slate with a raised clapper",
  },
  ...archiveModels,
};
export type ProjectSlug = keyof typeof models;
