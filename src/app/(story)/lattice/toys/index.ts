import type { Scene } from "../scenes";
import { browserToy } from "./browser";
import { cardsToy } from "./cards";
import { chipToy } from "./chip";
import { laptopToy } from "./laptop";
import { napToy } from "./nap";
import { rocketToy } from "./rocket";
import { towerToy } from "./tower";

// One for each chapter, in order.
export const lessons: Pick<Scene, "toy" | "spins">[] = [
  { toy: napToy },
  { toy: chipToy },
  { toy: laptopToy },
  { toy: towerToy },
  { toy: browserToy },
  // Dragging moves a card instead of the camera.
  { toy: cardsToy, spins: true },
  { toy: rocketToy },
];
