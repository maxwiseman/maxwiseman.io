import { palette, watchPalette } from "../palette";
import { type Settings, turnRadians } from "./settings";
import { chapterScroll } from "./scroll";
import { gpu, type Pose } from "./gpu";
import { scenes, type Scene } from "./scenes";
import type { Mesh } from "./mesh";
import { sample } from "./sample";
import { advanceEntrance, cellScale } from "./entrance";
import { createHand } from "./hand";
import type { Toy } from "./toy";

function software(canvas: HTMLCanvasElement, views: readonly Scene[]) {
  const ctx = canvas.getContext("2d")!;
  const models: (Mesh | undefined)[] = [];
  return {
    forget(index: number) {
      models[index] = undefined;
    },
    pose(p: Pose) {
      const cam = views[p.index]!;
      const points = sample(
        (models[p.index] ??= cam.build()),
        {
          ...cam,
          x: 500 + (cam.x - 500) * Math.cos(p.turn),
          yaw: cam.yaw + p.turn + p.yaw,
          pitch: cam.pitch + p.pitch,
        },
        p.columns,
      );
      const w = canvas.width;
      ctx.clearRect(0, 0, w, w);
      ctx.fillStyle = palette().ink;
      for (const { x, y, size } of points) {
        const side = size * p.size * cellScale(x, y, p.columns, p.entrance);
        ctx.fillRect(
          (x - side / 2) * w,
          (y - side / 2) * w,
          w * side,
          w * side,
        );
      }
    },
    destroy() {},
  };
}

export function mount(
  root: HTMLElement,
  canvas: HTMLCanvasElement,
  change: (i: number) => void,
  interactive: (v: boolean) => void,
  settings: Settings,
  outfit?: Scene,
) {
  const reduced = matchMedia("(prefers-reduced-motion:reduce)");

  const button = canvas.parentElement!;
  const last = scenes.length - 1;
  // A holiday can redress the portrait. The slot after the last chapter is
  // for a guest that stands in for the current model, like a countdown.
  const views = [...scenes];
  const guest = scenes.length;
  if (outfit) views[0] = outfit;
  const gl = canvas.getContext("webgl2", { antialias: false });
  let engine = gl ? gpu(gl, views) : software(canvas, views);
  let id = 0,
    previous = 0,
    flight = -1,
    flightTime = settings.morph,
    chapter = -1,
    stale = false,
    action = -1;
  let preview:
    ((travel: number, degrees: number, flying: boolean) => void) | undefined;
  let mx = 0,
    my = 0,
    clock = 0,
    pending = false;
  // Toys on stage, by view. Each starts fresh when its model arrives.
  const toys: (Toy | undefined)[] = [];
  const hand = createHand(
    button,
    canvas,
    () => views[pose.index],
    () => !!toys[pose.index],
    queue,
  );
  function retire(index: number) {
    if (!toys[index]) return;
    toys[index] = undefined;
    engine.forget(index);
  }
  function preference() {
    // Reduced motion shows each toy at rest.
    if (reduced.matches) toys.forEach((_, i) => retire(i));
    interactive(!!gl && !reduced.matches);
    queue();
  }

  const pose: Pose = {
    index: -1,
    turn: 0,
    size: 1,
    yaw: 0,
    pitch: 0,
    time: 0,
    action: 0,
    motion: true,
    columns: 96,
    entrance: 0,
  };

  function queue() {
    if (!id && !document.hidden) id = requestAnimationFrame(draw);
  }
  const scroll = chapterScroll(root, last, queue, settings);
  function draw(time: number) {
    id = 0;
    const dt = Math.min(64, time - previous);
    previous = time;
    const { index: next, shift: distance } = scroll.read();
    const moved = next !== chapter;
    const shown = views[guest] ? guest : next;
    const switched = stale || shown !== pose.index;
    const initial = pose.index === -1;
    if (moved) {
      chapter = next;
      change(next);
    }
    if (switched) {
      // Only guests arrive and leave quickly enough to keep time.
      flightTime =
        !moved && (shown === guest || pose.index === guest)
          ? Math.min(430, settings.morph)
          : settings.morph;
      pose.index = shown;
      stale = false;
      clock = 0;
      pending = false;
      action = -1;
    }
    pose.motion = !reduced.matches;
    if (!pose.motion) flight = action = -1;
    // A chapter change takes over from the first-load animation.
    if (!pose.motion || (switched && !initial)) pose.entrance = 1;
    else if (!initial && pose.entrance < 1)
      pose.entrance = advanceEntrance(pose.entrance, dt);
    const turn = pose.motion
      ? turnRadians(distance, settings, views[shown]!.maxRotation)
      : 0;
    const tilt = pose.motion ? (settings.tilt * Math.PI) / 180 : 0;
    const yaw = mx * tilt,
      pitch = my * tilt * 0.68;
    pose.size = settings.size / 100;
    const ease = switched || !pose.motion ? 1 : 1 - Math.exp(-dt / 70);
    if (switched || flight < 0) {
      pose.turn +=
        (turn - pose.turn) *
        (switched || !pose.motion ? 1 : 1 - Math.exp(-dt / 52));
      pose.yaw += (yaw - pose.yaw) * ease;
      pose.pitch += (pitch - pose.pitch) * ease;
      if (pose.motion && settings.idle) clock += dt * 0.001;
      pose.time = pose.motion ? clock : 0;
    }
    const { duration, rig, toy: make, spins } = views[shown]!;
    pose.rig = rig;
    const toy =
      gl && pose.motion && make ? (toys[shown] ??= make()) : undefined;
    if (toy && "move" in engine && (switched || flight < 0)) {
      const input = hand.frame(switched ? 0 : dt / 1000, clock);
      const { yaw: front, pitch: tip } = views[shown]!;
      pose.spin = spins ? 0 : input.spin;
      input.view = [
        front + pose.turn + pose.spin + pose.yaw * 0.84,
        tip + pose.pitch * 0.84,
      ];
      toy.frame(input);
      engine.move(shown, toy.vertices);
    }
    if (!toy) pose.spin = 0;
    if (action >= 0 && time - action >= duration) action = -1;
    pose.action = action < 0 ? 0 : Math.max(0, (time - action) / duration);
    if (!initial && switched && pose.motion && "prepare" in engine) {
      engine.prepare(pose);
      flight = time;
      // Changing clothes never interrupts the reader’s own scrolling.
      if (moved) scroll.lock(true);
    }
    if (flight >= 0 && "fly" in engine) {
      const t = (time - flight) / flightTime;
      if (t < 1) {
        preview?.(0, 0, true);
        engine.fly(t);
        queue();
        return;
      }
      flight = -1;
    }
    if (pending) {
      pending = false;
      action = time;
    }
    scroll.lock(false);
    preview?.(distance, (pose.turn * 180) / Math.PI, false);
    engine.pose(pose);
    if (
      pose.motion &&
      (pose.entrance < 1 ||
        toy ||
        (rig !== 0 && gl && settings.idle) ||
        Math.abs(pose.turn - turn) +
          Math.abs(pose.yaw - yaw) +
          Math.abs(pose.pitch - pitch) >
          0.0003 ||
        action >= 0)
    )
      queue();
  }
  function resize() {
    const w = Math.round(canvas.clientWidth * Math.min(3, devicePixelRatio));
    if (canvas.width !== w || canvas.height !== w)
      canvas.width = canvas.height = w;
    pose.columns = Math.round(
      ((canvas.clientWidth < 400 ? 80 : 96) * settings.density) / 100,
    );
    scroll.resize();
  }
  function point(e: PointerEvent) {
    if (e.pointerType !== "mouse" || reduced.matches) return;
    if (e.target instanceof Element && e.target.closest("[data-tuning]"))
      return;
    mx = (2 * e.clientX) / innerWidth - 1;
    my = (2 * e.clientY) / innerHeight - 1;
    queue();
  }
  function reset() {
    mx = my = 0;
    queue();
  }
  function play(event: MouseEvent) {
    const toy = toys[pose.index];
    if (toy) {
      // Ignore the end of a drag, and wait for the squares to land.
      if (flight < 0) toy.tap(...hand.at(event));
      return;
    }
    if (!gl || !pose.motion || !pose.rig || action >= 0) return;
    if (flight >= 0) pending = true;
    else action = performance.now();
    queue();
  }
  function resume() {
    if (document.hidden) {
      cancelAnimationFrame(id);
      id = 0;
    } else queue();
  }
  function lost(event: Event) {
    event.preventDefault();
    cancelAnimationFrame(id);
    id = 0;
  }
  function restored() {
    if (gl) {
      engine = gpu(gl, views);
      flight = -1;
      queue();
    }
  }
  function replace(index: number, view?: Scene) {
    if (view) views[index] = view;
    else views.length = guest;
    toys[index] = undefined;
    engine.forget(index);
    if (index === pose.index) stale = true;
    queue();
  }
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  observer.observe(root);

  addEventListener("pointermove", point, { passive: true });
  document.addEventListener("pointerleave", reset);
  document.addEventListener("visibilitychange", resume);
  canvas.addEventListener("webglcontextlost", lost);
  canvas.addEventListener("webglcontextrestored", restored);
  button.addEventListener("click", play);
  const unwatch = watchPalette(queue);

  reduced.addEventListener("change", preference);
  resize();
  preference();
  return {
    jump: scroll.jump,
    scrub: scroll.scrub,
    dress(view?: Scene) {
      const next = view ?? scenes[0]!;
      if (next !== views[0]) replace(0, next);
    },
    invite(view?: Scene) {
      if (view || views[guest]) replace(guest, view);
    },
    tune(values: Settings) {
      Object.assign(settings, values);
      resize();
    },
    watch(listener?: typeof preview) {
      preview = listener;
      queue();
    },
    renderer: gl ? "WebGL 2" : "Canvas 2D",
    destroy() {
      cancelAnimationFrame(id);
      observer.disconnect();
      scroll.destroy();
      removeEventListener("pointermove", point);
      document.removeEventListener("pointerleave", reset);
      document.removeEventListener("visibilitychange", resume);
      canvas.removeEventListener("webglcontextlost", lost);
      canvas.removeEventListener("webglcontextrestored", restored);
      button.removeEventListener("click", play);
      hand.destroy();
      unwatch();
      reduced.removeEventListener("change", preference);
      engine.destroy();
    },
  };
}
