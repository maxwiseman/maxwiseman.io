import { palette, watchPalette } from "../palette";
import { type Settings, turnRadians } from "./settings";
import { chapterScroll } from "./scroll";
import { gpu, type Pose } from "./gpu";
import { scenes } from "./scenes";
import { sample } from "./sample";
import { advanceEntrance, cellScale } from "./entrance";

function software(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d")!;
  const models = scenes.map((view) => view.build());
  return {
    pose(p: Pose) {
      const cam = scenes[p.index]!;
      const points = sample(
        models[p.index]!,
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
) {
  const reduced = matchMedia("(prefers-reduced-motion:reduce)");

  const button = canvas.parentElement!;
  const last = scenes.length - 1;
  const gl = canvas.getContext("webgl2", { antialias: false });
  let engine = gl ? gpu(gl, scenes) : software(canvas);
  let id = 0,
    previous = 0,
    flight = -1,
    action = -1;
  let preview:
    ((travel: number, degrees: number, flying: boolean) => void) | undefined;
  let mx = 0,
    my = 0,
    clock = 0,
    pending = false;
  function preference() {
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
    const switched = next !== pose.index;
    const initial = pose.index === -1;
    if (switched) {
      pose.index = next;
      change(next);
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
      ? turnRadians(distance, settings, scenes[next]!.maxRotation)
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
    const { duration, rig } = scenes[next]!;
    pose.rig = rig;
    if (action >= 0 && time - action >= duration) action = -1;
    pose.action = action < 0 ? 0 : Math.max(0, (time - action) / duration);
    if (!initial && switched && pose.motion && "prepare" in engine) {
      engine.prepare(pose);
      flight = time;
      scroll.lock(true);
    }
    if (flight >= 0 && "fly" in engine) {
      const t = (time - flight) / settings.morph;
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
        (next !== 0 && gl && settings.idle) ||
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
  function play() {
    if (!gl || !pose.motion || pose.index === 0 || action >= 0) return;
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
      engine = gpu(gl, scenes);
      flight = -1;
      queue();
    }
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
      unwatch();
      reduced.removeEventListener("change", preference);
      engine.destroy();
    },
  };
}
