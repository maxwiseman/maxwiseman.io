import type { Camera } from "../../lattice/mesh";
import { dressed, outfitLabel } from "../../lattice/outfits";
import type { Scene } from "../../lattice/scenes";
import type { Toy } from "../../lattice/toy";
import type { Occasion } from "../calendar";
import type { Look } from "../today";
import { bell } from "./bell";
import { cake } from "./cake";
import { egg } from "./egg";
import { ghost } from "./ghost";
import { gold } from "./gold";
import { letter } from "./letter";
import { orb } from "./orb";
import { scoreboard } from "./scoreboard";
import { sleigh } from "./sleigh";
import { turkey } from "./turkey";

type Role = {
  make: () => Toy;
  view: Camera;
  subject: string;
  // What a click does, for anyone who can’t see it coming.
  action: string;
  // Dragging turns the camera, unless the toy uses the spin itself.
  spins?: boolean;
};
export const cast: Record<Occasion, Role> = {
  valentines: {
    make: letter,
    view: { yaw: -0.3, pitch: 0.14, x: 500, y: 500, scale: 0.94 },
    subject: "An envelope sealed with a beating heart",
    action: "Open the letter",
  },
  "st-patricks": {
    make: gold,
    view: { yaw: 0.12, pitch: 0.24, x: 530, y: 500, scale: 0.88 },
    subject: "A pot of gold at the end of a rainbow",
    action: "Toss the gold",
  },
  easter: {
    make: egg,
    view: { yaw: -0.2, pitch: 0.2, x: 500, y: 540, scale: 0.94 },
    subject: "A painted egg wobbling in a nest",
    action: "Tap the egg",
  },
  independence: {
    make: bell,
    view: { yaw: -0.3, pitch: 0.1, x: 500, y: 500, scale: 0.92 },
    subject: "The Liberty Bell hanging from its yoke",
    action: "Ring the bell",
  },
  halloween: {
    make: ghost,
    view: { yaw: -0.12, pitch: 0.06, x: 490, y: 500, scale: 0.95 },
    subject: "A ghost holding a jack-o’-lantern pail",
    action: "Startle the ghost",
  },
  thanksgiving: {
    make: turkey,
    view: { yaw: -0.22, pitch: 0.12, x: 500, y: 560, scale: 0.98 },
    subject: "A turkey showing off its tail",
    action: "Ruffle the turkey’s feathers",
  },
  christmas: {
    make: sleigh,
    view: { yaw: 0.52, pitch: 0.24, x: 510, y: 520, scale: 0.86 },
    subject: "A sleigh full of presents with a teddy bear up front",
    action: "Fly the sleigh in a loop",
  },
  birthday: {
    make: cake,
    view: { yaw: 0, pitch: 0.3, x: 500, y: 520, scale: 0.96 },
    subject:
      "A birthday cake with five lit candles and the name Max on the side",
    action: "Blow out the candles",
  },
  "new-year": {
    make: orb,
    view: { yaw: -0.2, pitch: 0.12, x: 500, y: 500, scale: 0.94 },
    subject: "A crystal ball on a mast above the new year",
    action: "Drop the ball",
    spins: true,
  },
  gameday: {
    make: scoreboard,
    view: { yaw: -0.16, pitch: 0.2, x: 500, y: 506, scale: 0.92 },
    subject: "A football scoreboard under a pair of goalposts",
    action: "Kick a field goal",
  },
};

export type Guest = { scene: Scene; subject: string; action?: string };
const ready = new Map<string, Guest>();
// Keep one scene per role. The player compares them to notice a change.
export function guest(id: Occasion, look: Look): Guest {
  const key = `${id} ${look}`;
  let found = ready.get(key);
  if (!found) {
    const { make, view, subject, action, spins } = cast[id];
    found =
      look === "costume"
        ? {
            scene: dressed(id),
            subject: `Max Wiseman in an aviation headset and ${outfitLabel(id)}`,
          }
        : {
            scene: {
              ...view,
              build: () => {
                const { mesh, vertices } = make();
                mesh.vertices = [...vertices];
                return mesh;
              },
              toy: make,
              spins,
              maxRotation: 38,
            },
            subject,
            action,
          };
    ready.set(key, found);
  }
  return found;
}
