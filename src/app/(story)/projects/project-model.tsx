"use client";
import { useContext, useLayoutEffect, useRef } from "react";
import { watchPalette } from "../palette";
import { advanceEntrance } from "../lattice/entrance";
import { ProjectStage, type Stage } from "./stage";
import { archiveModels } from "./models/archive";
import { models, type ProjectSlug } from "./models";
import s from "./projects.module.css";

function animateModel(
  stage: Stage,
  canvas: HTMLCanvasElement,
  slug: ProjectSlug,
  article: boolean,
) {
  const frame = canvas.parentElement!;
  const compact = !article && slug in archiveModels;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const base = models[slug],
    view = { ...base };
  const ctx = canvas.getContext("2d")!;
  let id = 0,
    visible = true,
    first = true,
    entrance = 0,
    mx = 0,
    my = 0,
    previous = 0;
  function schedule() {
    if (!id && visible) id = requestAnimationFrame(draw);
  }
  function draw(now: number) {
    id = 0;
    const rect = frame.getBoundingClientRect();
    const position = Math.max(
      -1,
      Math.min(
        1,
        (rect.top + rect.height / 2 - innerHeight / 2) / (innerHeight * 0.65),
      ),
    );
    const yaw =
      base.yaw * (article ? 0.59 : 1) +
      (reduced.matches ? 0 : position * 0.13 + mx);
    const pitch = base.pitch + (reduced.matches ? 0 : my);
    const a =
      first || reduced.matches
        ? 1
        : 1 - Math.exp(-Math.min(70, now - previous) / 76);
    if (reduced.matches) entrance = 1;
    else if (!first && entrance < 1)
      entrance = advanceEntrance(entrance, now - previous);
    previous = now;
    const width = Math.max(
      1,
      Math.round(rect.width * Math.min(devicePixelRatio, 3)),
    );
    if (canvas.width !== width || canvas.height !== width)
      canvas.width = canvas.height = width;
    view.yaw += (yaw - view.yaw) * a;
    view.pitch += (pitch - view.pitch) * a;
    first = false;
    stage.draw(ctx, slug, view.yaw, view.pitch, compact, entrance);
    if (
      entrance < 1 ||
      Math.abs(view.yaw - yaw) + Math.abs(view.pitch - pitch) > 0.0005
    )
      schedule();
  }
  function mouse(event: PointerEvent) {
    if (event.pointerType !== "mouse" || reduced.matches) return;
    mx = ((2 * event.clientX) / innerWidth - 1) * 0.074;
    my = ((2 * event.clientY) / innerHeight - 1) * 0.052;
    schedule();
  }
  function leave() {
    mx = my = 0;
    schedule();
  }
  const resize = new ResizeObserver(schedule);
  const observer = new IntersectionObserver(
    ([entry]) => {
      visible = !!entry?.isIntersecting;
      if (visible) schedule();
    },
    { rootMargin: "0px" },
  );
  observer.observe(frame);
  resize.observe(frame);
  window.addEventListener("pointermove", mouse, { passive: true });
  document.addEventListener("pointerleave", leave);
  window.addEventListener("blur", leave);
  window.addEventListener("scroll", schedule, { passive: true });
  const unwatch = watchPalette(schedule);

  reduced.addEventListener("change", leave);
  schedule();
  return () => {
    cancelAnimationFrame(id);
    resize.disconnect();
    observer.disconnect();
    window.removeEventListener("pointermove", mouse);
    document.removeEventListener("pointerleave", leave);
    window.removeEventListener("blur", leave);
    window.removeEventListener("scroll", schedule);
    unwatch();
    reduced.removeEventListener("change", leave);
  };
}

export function ProjectModel({
  slug,
  article = false,
}: {
  slug: ProjectSlug;
  article?: boolean;
}) {
  const stage = useContext(ProjectStage)!;
  const canvas = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const node = canvas.current!;
    let stop: (() => void) | undefined;
    const start = () => {
      stop ??= animateModel(stage, node, slug, article);
    };
    // Distant list entries need no graphics context until they're nearly visible.
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          start();
          observer.disconnect();
        }
      },
      { rootMargin: "360px" },
    );
    const box = node.getBoundingClientRect();
    if (article || (box.top < innerHeight + 300 && box.bottom > -300)) start();
    else observer.observe(node);
    return () => {
      observer.disconnect();
      stop?.();
    };
  }, [stage, slug, article]);
  const object = (
    <span className={s.object}>
      <canvas ref={canvas} role="img" aria-label={models[slug].subject} />
    </span>
  );
  if (article) return <div className={s.hero}>{object}</div>;
  return object;
}
