"use client";
import { useEffect, useRef } from "react";
import { birthday } from "./balloons";
import { halloween } from "./bats";
import type { Occasion } from "./calendar";
import { stPatricks } from "./clovers";
import { easter, thanksgiving } from "./critters";
import { gameday } from "./crowd";
import { EggHunt } from "./egg-hunt";
import { independence, newYears } from "./fireworks";
import { valentines } from "./hearts";
import { createPen, type MakeShow } from "./pen";
import { christmas } from "./snow";
import { onSurprise } from "./today";
import s from "./party.module.css";

const shows: Record<Occasion, MakeShow> = {
  valentines,
  "st-patricks": stPatricks,
  easter,
  independence,
  halloween,
  thanksgiving,
  christmas,
  birthday,
  "new-year": newYears,
  gameday,
};

function perform(canvas: HTMLCanvasElement, make: MakeShow) {
  const pen = createPen(canvas);
  pen.resize();
  const show = make(pen);
  const root = document.documentElement;
  const events = new AbortController();
  const options = { passive: true, signal: events.signal };
  const { pointer } = pen;
  let id = 0,
    previous = 0,
    moved = 0;

  function frame(now: number) {
    id = requestAnimationFrame(frame);
    // A tab in the background comes back to the scene it left.
    const dt = previous ? Math.min(0.05, (now - previous) / 1000) : 0;
    previous = now;
    pen.begin(now, dt);
    show.frame(dt);
    root.toggleAttribute(
      "data-catch",
      pointer.active && !!show.catches?.(pointer.x, pointer.y),
    );
  }
  function follow(event: PointerEvent) {
    if (event.pointerType !== "mouse") return;
    const { clientX: x, clientY: y, timeStamp } = event;
    const seconds = Math.max(8, timeStamp - moved) / 1000;
    if (pointer.active) {
      pointer.vx += ((x - pointer.x) / seconds - pointer.vx) * 0.4;
      pointer.vy += ((y - pointer.y) / seconds - pointer.vy) * 0.4;
    }
    moved = timeStamp;
    Object.assign(pointer, { x, y, active: true });
  }
  function leave() {
    Object.assign(pointer, { x: -999, y: -999, vx: 0, vy: 0, active: false });
  }
  function tap(event: MouseEvent) {
    // Links and controls keep their clicks. The model shares its own.
    const taken =
      event.target instanceof Element &&
      event.target.closest(
        "a, button:not([data-figure]), input, dialog, [data-tuning]",
      );
    const keyboard = !event.detail;
    if (taken || keyboard || !getSelection()?.isCollapsed) return;
    const { clientX: x, clientY: y } = event;
    // A toy keeps its clicks too, unless something drifts in front of it.
    const toy =
      event.target instanceof Element && event.target.closest("[data-toy]");
    if (toy && !show.catches?.(x, y)) return;
    show.tap?.(x, y);
  }
  window.addEventListener("pointermove", follow, options);
  document.addEventListener("pointerleave", leave, options);
  window.addEventListener("click", tap, options);
  const quit = onSurprise(show.surprise);
  const observer = new ResizeObserver(pen.resize);
  observer.observe(canvas);
  id = requestAnimationFrame(frame);
  return () => {
    cancelAnimationFrame(id);
    events.abort();
    observer.disconnect();
    quit();
    show.stop?.();
    root.removeAttribute("data-catch");
    canvas.width = 0;
  };
}

export default function Party({ holiday }: { holiday: Occasion }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    // Reduced motion keeps the outfit and the eggs, and nothing that moves.
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let stop: (() => void) | undefined;
    function sync() {
      stop?.();
      stop = reduced.matches
        ? undefined
        : perform(canvas.current!, shows[holiday]);
    }
    sync();
    reduced.addEventListener("change", sync);
    return () => {
      reduced.removeEventListener("change", sync);
      stop?.();
    };
  }, [holiday]);
  return (
    <>
      {holiday === "easter" && <EggHunt />}
      <canvas ref={canvas} className={s.weather} aria-hidden="true" />
    </>
  );
}
