import { part } from "../channels";
import { chip } from "../chip";
import { place, puppet, swell, within } from "../kit";

const length = 2.36; // seconds to separate and reassemble

// The layers separate with a click. Otherwise the chip minds its own business.
export function chipToy() {
  const doll = puppet(chip());
  const pins = doll.named(part.pin);
  const lid = doll.named(part.chipCover);
  const base = [...doll.named(part.substrate), ...pins];
  const die = doll.named(part.body);
  const lean: [number, number] = [0, 0];
  let since = length,
    before = 0,
    pulse = 0;
  for (const pin of pins)
    pin.warp = (at) => {
      // The four sides share a pulse that travels clockwise around the pins.
      const t = (((pulse - pin.joint[0] / 48) % 1) + 1) % 1;
      at[3]! -= 0.55 * swell(t, 0, 0.06, 0.09, 0.19);
    };

  return doll.toy(
    ({ dt, time }) => {
      since += dt;
      pulse = time * 0.28;
      const open = swell(since / length, 0.02, 0.37, 0.62, 0.99);
      const root = place([0, 0, 0], { size: 1 - 0.19 * open });
      const above = within(root, place([0, 0, 242 * open])),
        below = within(root, place([0, 0, -242 * open]));
      for (const cut of die) cut.at = root;
      for (const cut of lid) cut.at = above;
      for (const cut of base) cut.at = below;
      lean[0] = -0.57 * open;
      // With idle motion off, the pulse waits and there’s nothing to draw.
      const waiting = dt > 0 && time === before;
      before = time;
      return waiting && since >= length;
    },
    () => {
      if (since >= length) since = 0;
    },
    { lean },
  );
}
