"use client";
import { useEffect, useRef } from "react";
import { layers } from "./layers";
import { sample } from "../lattice/sample";
import { cellScale, advanceEntrance } from "../lattice/entrance";
import { palette, watchPalette } from "../palette";

export function Illustration() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d")!;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let id = 0,
      last = 0,
      entrance = 0,
      target = 0,
      lift = 0;
    function queue() {
      if (!id) id = requestAnimationFrame(paint);
    }
    function paint(now: number) {
      id = 0;
      const dt = last ? Math.min(50, now - last) : 0;
      last = now;
      entrance = reduced.matches ? 1 : advanceEntrance(entrance, dt);
      lift = reduced.matches
        ? 0
        : lift + (target - lift) * (1 - Math.exp(-dt / 95));
      const width = Math.round(
        canvas.clientWidth * Math.min(3, devicePixelRatio),
      );
      if (canvas.width !== width) canvas.width = canvas.height = width;
      ctx.clearRect(0, 0, width, width);
      ctx.fillStyle = palette().ink;
      const cols = 48;
      const mesh = layers.build(198 + lift * 64);
      const view = {
        ...layers,
        yaw: layers.yaw + 0.16 * lift,
        pitch: layers.pitch - 0.06 * lift,
      };
      for (const { x, y, size } of sample(mesh, view, cols)) {
        const side = size * cellScale(x, y, cols, entrance);
        ctx.fillRect(
          (x - side / 2) * width,
          (y - side / 2) * width,
          side * width,
          side * width,
        );
      }
      if (entrance < 1 || (!reduced.matches && Math.abs(target - lift) > 0.001))
        queue();
    }
    function expand() {
      target = 1;
      queue();
    }
    function collapse() {
      target = 0;
      queue();
    }
    const resize = new ResizeObserver(queue);
    resize.observe(canvas);
    const unwatch = watchPalette(queue);
    reduced.addEventListener("change", queue);
    canvas.addEventListener("pointerenter", expand);
    canvas.addEventListener("pointerleave", collapse);
    queue();
    return () => {
      cancelAnimationFrame(id);
      resize.disconnect();
      unwatch();
      reduced.removeEventListener("change", queue);
      canvas.removeEventListener("pointerenter", expand);
      canvas.removeEventListener("pointerleave", collapse);
    };
  }, []);
  return <canvas ref={ref} aria-hidden="true" width="256" height="256" />;
}
