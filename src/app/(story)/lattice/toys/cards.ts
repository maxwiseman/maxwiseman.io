import { part } from "../channels";
import {
  ease,
  mix,
  place,
  puppet,
  reach,
  spring,
  swell,
  within,
  type V3,
} from "../kit";
import { flashcards } from "../web";

// Each card stands a step behind the one before it.
const slot = (n: number): V3 => [80 * n, -98 * n, -203 * n];
const flight = 0.78;

// Click to flip the front card. Drag it aside to send it to the back.
export function cardsToy() {
  const doll = puppet(flashcards());
  // The mesh is built from back to front.
  const deck = doll
    .named(part.card)
    .reverse()
    .map((cut, i) => ({
      cut,
      born: i,
      place: spring(90, 13, i),
      flown: 99,
      from: 0,
      way: 1,
    }));
  const [question] = doll.named(part.question);
  const asks = deck[0]!;
  const order = [...deck];
  const across = spring(150, 13),
    rise = spring(150, 12),
    tiltX = spring(120, 11),
    tiltY = spring(120, 11);
  const lean: [number, number] = [0, 0];
  let since = 99,
    flips = false,
    gripped = false,
    pull = 0,
    last = 0,
    rush = 0;

  return doll.toy(
    ({ dt, time, x, y, active, held, spin }) => {
      since += dt;
      const front = order[0]!;
      const flip = flips ? swell(since, 0.1, 0.56, 1.35, 1.95) : 0;
      const lift = flips ? swell(since, 0, 0.35, 1.6, 2.1) : 0;
      if (held && !gripped) {
        gripped = true;
        last = spin;
        pull = 0;
      }
      if (held) {
        // A whole turn of drag is worth about a card and a half.
        pull += (spin - last) * 240;
        rush += (((spin - last) * 240) / Math.max(dt, 0.008) - rush) * 0.4;
        last = spin;
      } else if (gripped) {
        gripped = false;
        if (Math.abs(pull + rush * 0.12) > 190) {
          front.way = Math.sign(pull + rush * 0.12);
          front.from = across.x;
          front.flown = 0;
          order.push(order.shift()!);
          across.x = across.v = 0;
          order.forEach((card, i) => {
            if (card !== front) card.place.v -= 1.2 * (3 - i);
          });
          flips = false;
        }
        pull = rush = 0;
      }
      across.to(held ? pull : 0, dt);
      const close =
        active && !flip && !held ? 1 - ease(Math.hypot(x, y) / 620) : 0;
      tiltX.to(close * reach(x / 320), dt);
      tiltY.to(close * reach(y / 320), dt);
      rise.to(Math.max(close * 0.24, held ? 0.4 : 0), dt);
      lean[0] = 0.39 * lift;
      lean[1] = -0.29 * lift;

      order.forEach((card, i) => {
        card.flown += dt;
        const { cut, born } = card;
        const flying = card.flown < flight;
        const at = card.place.to(flying ? 2 : i, dt);
        const top = card === order[0] && !flying;
        const [px, py, pz] = slot(at);
        const [ox, oy, oz] = slot(born);
        const pivot: V3 = cut.center;
        let shift: V3 = [px - ox, py - oy, pz - oz],
          roll = 0,
          yaw = 0,
          pitch = 0,
          size = 1;
        if (top) {
          const carried = across.x;
          shift = [
            shift[0] + carried + 74 * lift + 60 * lift,
            shift[1] - 108 * lift - 26 * rise.x - Math.abs(carried) * 0.16,
            shift[2] + 150 * lift + 110 * rise.x,
          ];
          roll = carried * 0.0006;
          yaw = tiltX.x * 0.12;
          pitch = Math.PI * flip - tiltY.x * 0.1;
        } else {
          shift[0] += 60 * lift;
        }
        if (flying) {
          // Out to the side, around the stack, and in at the back.
          const t = card.flown / flight;
          const arc = Math.sin(Math.PI * Math.min(1, 0.16 + 0.84 * t));
          const s = ease((t - 0.12) / 0.88);
          const [bx, by, bz] = slot(2);
          shift = [
            mix(card.from, 0, s) + card.way * 300 * arc + bx * s - ox,
            by * s - oy - 150 * arc,
            mix(60, bz, s) - oz,
          ];
          roll = card.way * Math.PI * 2 * ease(t);
          size = 1 - 0.52 * arc;
        }
        cut.at = place(shift, { roll, yaw, pitch, size }, pivot);
        if (card === asks) {
          const blink = flip ? 0 : swell(time % 3.8, 2.55, 2.67, 2.71, 2.88);
          question!.at = within(
            cut.at,
            place(
              [0, 0, 0],
              { size: [1, 1 - 0.94 * blink, 1] },
              question!.joint,
            ),
          );
        }
      });
    },
    () => {
      if (since < 2.1 || order.some((card) => card.flown < flight)) return;
      since = 0;
      flips = true;
    },
    { lean },
  );
}
