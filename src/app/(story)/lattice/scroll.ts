import { trackHeight, type Settings } from "./settings";

/** Travel one turn from rest to a chapter boundary. A morph lands at the
 * next rest position. Only scroll input during the morph is discarded. */
export function chapterScroll(
  root: HTMLElement,
  last: number,
  queue: () => void,
  settings: Settings,
) {
  const page = root.firstElementChild!;
  const turns = 2 * last + 1;
  let step = 0,
    shift = 0,
    current = -1,
    requested: number | null = null;
  let locked = false;
  let touch: AbortController | undefined;
  let released = false;

  // Stop native momentum only after the finger lifts. A held swipe or wheel
  // stream can continue on the first frame after the morph.
  function holdMomentum() {
    root.toggleAttribute("data-hold-momentum", locked && released);
  }
  function release() {
    touch?.abort();
    released = true;
    holdMomentum();
  }
  function startTouch(e: TouchEvent) {
    touch?.abort();
    released = false;
    holdMomentum();
    if (!e.target || e.touches.length !== 1) return;
    touch = new AbortController();
    // The text under the finger can leave the DOM when the chapter changes.
    const options = { signal: touch.signal, passive: true };
    e.target.addEventListener("touchend", release, options);
    e.target.addEventListener("touchcancel", release, options);
  }
  function lock(value: boolean) {
    if (value === locked) return;
    locked = value;
    holdMomentum();
    if (!locked) released = false;
  }
  function center(top: number) {
    if (Math.abs(window.scrollY - top) > 0.5)
      window.scrollTo({ top, behavior: "instant" });
  }
  function resize() {
    // A shorter viewport may clamp scrollY before ResizeObserver runs.
    // Restore the last rendered position in chapter units.
    const progress = current * 2 + shift;
    root.style.height = trackHeight(last, settings.distance);
    const next = Math.max(1, (root.offsetHeight - page.clientHeight) / turns);
    if (current >= 0 && Math.abs(next - step) > 0.01) center(progress * next);
    step = next;
    queue();
  }
  function jump(index: number) {
    requested = index;
    queue();
  }
  function scrub(progress: number) {
    if (locked || current < 0) return;
    const start = current * 2 * step;
    const direction = window.scrollY < start - 1 ? -1 : 1;
    // Keep the end of the preview inside the current chapter.
    center(start + direction * Math.min(progress * step, step - 2));
    queue();
  }
  function canAdvance(direction: number) {
    return direction > 0 ? current < last : current > 0;
  }
  function read() {
    const position = Math.max(0, Math.min(turns, window.scrollY / step));
    if (current < 0) current = Math.min(last, Math.round(position / 2));
    const travel = position - current * 2;
    if (
      requested !== null ||
      (!locked && canAdvance(travel) && Math.abs(travel) >= 1 - 0.5 / step)
    ) {
      current = requested ?? current + Math.sign(travel);
      requested = null;
      shift = 0;
      center(current * 2 * step);
      return { index: current, shift: 0 };
    }
    if (locked) {
      center(current * 2 * step);
      return { index: current, shift: 0 };
    }
    shift = Math.max(-1, Math.min(1, travel));
    return { index: current, shift };
  }
  function wheel(e: WheelEvent) {
    if (released) {
      released = false;
      holdMomentum();
    }
    if (e.ctrlKey || e.metaKey || e.shiftKey || !e.deltaY || e.defaultPrevented)
      return;
    if (!e.cancelable) return;
    if (locked || requested !== null) {
      e.preventDefault();
      return;
    }
    if (current < 0) return;
    // Stop a large wheel step before the browser starts its own scroll past
    // the boundary. Native scrolling still handles travel inside the model.
    const direction = Math.sign(e.deltaY);
    const delta =
      e.deltaY *
      (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? page.clientHeight : 1);
    if (
      canAdvance(direction) &&
      direction * (window.scrollY + delta - current * 2 * step) >= step - 0.5
    ) {
      e.preventDefault();
      jump(current + direction);
    }
  }
  function key(e: KeyboardEvent) {
    if (
      e.ctrlKey ||
      e.metaKey ||
      e.altKey ||
      e.defaultPrevented ||
      e.target instanceof HTMLInputElement
    )
      return;
    if (e.key === "Home" || e.key === "End") {
      e.preventDefault();
      jump(e.key === "Home" ? 0 : last);
    }
  }
  addEventListener("scroll", queue, { passive: true });
  root.addEventListener("touchstart", startTouch, { passive: true });
  root.addEventListener("wheel", wheel, { passive: false });
  addEventListener("keydown", key);
  resize();
  return {
    resize,
    jump,
    scrub,
    read,
    lock,
    destroy() {
      touch?.abort();
      lock(false);
      root.removeEventListener("touchstart", startTouch);
      removeEventListener("scroll", queue);
      root.removeEventListener("wheel", wheel);
      removeEventListener("keydown", key);
    },
  };
}
