import { part } from "../channels";
import { laptop } from "../laptop";
import {
  ease,
  place,
  puppet,
  reach,
  seen,
  spring,
  swell,
  within,
  type V3,
} from "../kit";
import { wallpaper } from "./sky";

const hinge: V3 = [0, 116, -197];
const shut = -1.785;
// Physical keys, by the row and column they share with the model.
const rows = [
  "Escape F1 F2 F3 F4 F5 F6 F7 F8 F9 F10 F11 F12 Delete",
  "Backquote Digit1 Digit2 Digit3 Digit4 Digit5 Digit6 Digit7 Digit8 Digit9 Digit0 Minus Equal Backspace",
  "Tab KeyQ KeyW KeyE KeyR KeyT KeyY KeyU KeyI KeyO KeyP BracketLeft BracketRight Backslash",
  "CapsLock KeyA KeyS KeyD KeyF KeyG KeyH KeyJ KeyK KeyL Semicolon Quote Enter Enter",
  "ShiftLeft KeyZ KeyX KeyC KeyV KeyB KeyN KeyM Comma Period Slash ShiftRight ArrowUp PageUp",
  "ControlLeft Fn AltLeft MetaLeft Space MetaRight AltRight ArrowLeft ArrowDown ArrowRight",
].map((row) => row.split(" "));

// Slam the lid and it creaks back open. The keys feel the pointer, and typing
// on a real keyboard presses the same ones here.
export function laptopToy() {
  const doll = puppet(laptop());
  const [shell, ridges] = doll.named(part.lid),
    [sky] = doll.named(part.sky),
    [sun] = doll.named(part.sun);
  const deck = doll.named(part.body);
  const keys = doll.named(part.key).map((cut) => ({
    cut,
    code: rows[cut.joint[0]]![cut.joint[1]]!,
    dip: spring(700, 26),
  }));
  const screen = wallpaper(doll, sky!, sun!, ridges!);
  const down = new Set<string>();
  const swing = spring(70, 9),
    hop = spring(260, 13),
    tip = spring(120, 9);
  const lean: [number, number] = [0, 0];
  let since = 99,
    slammed = true,
    typing = 0,
    letter = -1;

  return doll.toy(
    (input) => {
      const { dt, time, x, y, active, view } = input;
      since += dt;
      // Falling, shut, then a slow creak and a small overshoot.
      const falling = Math.min(1, since / 0.24) ** 2;
      const rising = ease((since - 1.05) / 0.95);
      const bounce = 0.1 * swell(since, 0.24, 0.3, 0.3, 0.4);
      const closed = Math.max(0, falling * (1 - rising) - bounce);
      if (!slammed && since > 0.24) {
        slammed = true;
        hop.v -= 760;
        tip.v += 1.9;
        for (const { dip } of keys) dip.v -= 200 + 260 * Math.random();
      }
      if (rising > 0 && rising < 1) swing.v += 2.2 * dt;
      const nudge = active && since > 2 ? reach(-y / 460) * 0.09 : 0;
      swing.to(nudge, dt);
      const root = place(
        [0, hop.to(0, dt) - 148 * closed, 0],
        { pitch: tip.to(0, dt) * 0.12 },
        [0, 150, 0],
      );
      lean[1] = 0.25 * closed;
      const cover = within(
        root,
        place(
          hinge,
          { pitch: shut * closed + swing.x * (1 - closed) },
          [0, 0, 0],
        ),
      );
      const flap = within(cover, place([-hinge[0], -hinge[1], -hinge[2]]));
      for (const cut of [shell!, ridges!, sky!]) cut.at = flap;
      for (const cut of deck) cut.at = root;
      // The screen wakes up once there is room to see it.
      screen.frame(input, flap, since < 1.9 ? ease((since - 1.5) / 0.35) : 1);

      // Someone is always typing something.
      if (time > typing) {
        const pause = Math.random() < 0.16 ? 1.5 : 0;
        typing = time + 0.09 + 0.16 * Math.random() + pause;
        letter =
          active || pause || closed > 0
            ? -1
            : 15 + Math.floor(Math.random() * 50);
      }
      keys.forEach(({ cut, code, dip }, i) => {
        const [px, py] = seen(cut.center, view);
        const under = active
          ? 1 - ease((Math.hypot(px - x, py - y) - 12) / 52)
          : 0;
        const pressed = down.has(code) || i === letter ? 1 : under;
        dip.to(pressed * 13, dt);
        cut.at = within(root, place([0, Math.max(-60, dip.x), 0]));
        cut.ink = 1 - 0.035 * Math.max(0, dip.x);
      });
    },
    () => {
      if (since < 2.1) return;
      since = 0;
      slammed = false;
    },
    {
      lean,
      key(code, pressed) {
        if (pressed) down.add(code);
        else down.delete(code);
      },
    },
  );
}
