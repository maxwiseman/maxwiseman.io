import { isDark } from "../palette";
import type { Camera } from "./mesh";
import type { Input } from "./toy";

const reach = 6; // CSS pixels before a press counts as a drag
const linger = 1500; // How long a toy remembers a touch, in milliseconds

// Turn pointer events into something a toy can feel. A mouse is felt across
// the whole window. A finger only counts on the model, so scrolling still works.
export function createHand(
  button: HTMLElement,
  canvas: HTMLElement,
  view: () => Camera | undefined,
  playing: () => boolean,
  wake: () => void,
) {
  const events = new AbortController();
  const { signal } = events;
  const input: Input = {
    dt: 0,
    time: 0,
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    active: false,
    held: false,
    quiet: 0,
    dark: false,
    spin: 0,
    view: [0, 0],
  };
  let here: [number, number] | undefined,
    last: [number, number] | undefined,
    expires = Infinity;
  let press: { id: number; x: number; from: number; at: number } | undefined,
    dragging = false,
    dragged = false,
    whirl = 0;

  function locate(clientX: number, clientY: number): [number, number] {
    const { x = 500, y = 500, scale = 1 } = view() ?? {};
    const box = canvas.getBoundingClientRect();
    return [
      (((clientX - box.left) / box.width) * 1000 - x) / scale,
      (((clientY - box.top) / box.height) * 1000 - y) / scale,
    ];
  }
  function move(event: PointerEvent) {
    const held = press?.id === event.pointerId;
    if (event.pointerType !== "mouse" && !held) return;
    here = locate(event.clientX, event.clientY);
    expires = Infinity;
    if (press && held) {
      if (!dragging && Math.abs(event.clientX - press.from) > reach) {
        dragging = dragged = true;
        button.setPointerCapture(event.pointerId);
        button.setAttribute("data-held", "");
      }
      if (dragging) {
        const turned = ((event.clientX - press.x) / canvas.clientWidth) * 4.4;
        const seconds = Math.max(4, event.timeStamp - press.at) / 1000;
        input.spin += turned;
        whirl += (turned / seconds - whirl) * 0.35;
      }
      press.x = event.clientX;
      press.at = event.timeStamp;
    }
    if (playing()) wake();
  }
  function release(event: PointerEvent) {
    if (press?.id !== event.pointerId) return;
    // Letting go after a pause leaves no momentum.
    if (event.timeStamp - press.at > 90) whirl = 0;
    whirl = Math.min(13, Math.max(-13, whirl));
    press = undefined;
    dragging = false;
    button.removeAttribute("data-held");
    if (event.pointerType !== "mouse") expires = performance.now() + linger;
    wake();
  }
  function forget() {
    here = undefined;
  }
  button.addEventListener(
    "pointerdown",
    (event) => {
      dragged = false;
      if (!playing() || event.button || !event.isPrimary) return;
      const { pointerId: id, clientX: x, timeStamp: at } = event;
      press = { id, x, from: x, at };
      here = locate(x, event.clientY);
      expires = Infinity;
      whirl = 0;
    },
    { signal },
  );
  addEventListener("pointermove", move, { passive: true, signal });
  addEventListener("pointerup", release, { signal });
  addEventListener("pointercancel", release, { signal });
  document.addEventListener("pointerleave", forget, { signal });
  // The click at the end of a drag belongs to the drag.
  button.addEventListener(
    "click",
    (event) => {
      if (!dragged || !event.detail) return;
      dragged = false;
      event.preventDefault();
      event.stopImmediatePropagation();
    },
    { capture: true, signal },
  );

  return {
    frame(dt: number, time: number) {
      if (performance.now() > expires) {
        forget();
        expires = Infinity;
      }
      const before = last;
      last = here;
      input.dt = dt;
      input.time = time;
      input.dark = isDark();
      input.active = !!here;
      input.held = dragging;
      if (here) [input.x, input.y] = here;
      const speed = (i: 0 | 1) =>
        here && before && dt ? (here[i] - before[i]) / dt : 0;
      input.vx += (speed(0) - input.vx) * 0.5;
      input.vy += (speed(1) - input.vy) * 0.5;
      if (!dragging) {
        // Momentum carries it around, then it settles facing the front.
        whirl += (-9 * Math.sin(input.spin) - 1.7 * whirl) * dt;
        input.spin += whirl * dt;
      }
      return input;
    },
    // Keyboard clicks land in the middle.
    at: (event: MouseEvent): [number, number] =>
      event.detail ? locate(event.clientX, event.clientY) : [0, 0],
    destroy() {
      events.abort();
    },
  };
}
