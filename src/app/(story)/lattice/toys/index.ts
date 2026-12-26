import type { Scene } from "../scenes";
import { browserToy } from "./browser";
import { cardsToy } from "./cards";
import { chipToy } from "./chip";
import { laptopToy } from "./laptop";
import { napToy } from "./nap";
import { rocketToy } from "./rocket";
import { towerToy } from "./tower";

// One for each chapter, in order.
export type Lesson = Pick<Scene, "toy" | "spins" | "fixed">;
export const lessons: Lesson[] = [
  { toy: napToy },
  { toy: chipToy, fixed: true },
  { toy: laptopToy },
  { toy: towerToy },
  { toy: browserToy },
  // Dragging moves a card instead of the camera.
  { toy: cardsToy, spins: true },
  { toy: rocketToy },
];
