"use client";

import Image from "next/image";
import {
  createContext,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ComponentProps,
  type MouseEvent,
  type ReactNode,
} from "react";
import { darkScheme, watchPalette, useDarkMode } from "../palette";
import { imagesChanged, resetPreviews } from "../dev-settings";
import { lattice, type Origin } from "./reveal";
import { images } from "./images";
import s from "./shot.module.css";

type Entry = { id: keyof typeof images; caption: string; alt: string };
type Registered = Entry & { element: HTMLButtonElement };
type Selection = { entry: Registered; origin: Origin; clear?: boolean };
const Gallery = createContext<{
  entries: Map<string, Registered>;
  open: (selection: Selection) => void;
  seen: Set<string>;
  current?: string;
} | null>(null);

type ProjectImageProps = Omit<ComponentProps<typeof Image>, "id" | "src"> & {
  id: Entry["id"];
};

function ProjectImage({ id, alt, ...props }: ProjectImageProps) {
  const { light, dark } = images[id];
  const night = useDarkMode();
  const media = night === undefined ? darkScheme : night ? "all" : "not all";
  return (
    <picture>
      {dark && <source media={media} srcSet={dark} />}
      <Image src={light} unoptimized alt={alt} {...props} />
    </picture>
  );
}

function ImagePlaceholder({ failed }: { failed: boolean }) {
  return (
    <span className={s.placeholder}>
      <svg viewBox="0 0 116 70" fill="currentColor" aria-hidden="true">
        <path d={landscape} />
      </svg>
      <span role="status">{failed ? "Retry screenshot" : "Loading image"}</span>
    </span>
  );
}

// Embedded in the page so the loading mark needs no image request.
const landscape = Array.from({ length: 29 * 17 }, (_, i) => {
  const x = i % 29,
    y = Math.floor(i / 29);
  const sky = Math.hypot(x - 21, y - 3) < 2.65;
  const ridge = Math.min(3 + Math.abs(x - 9), 7 + Math.abs(x - 20));
  const size = sky ? 3.6 : y >= ridge ? 3.6 - (2.3 * (y - ridge)) / 14 : 0.6;
  return (
    "M" +
    (x * 4 + 2 - size / 2) +
    " " +
    (y * 4 + 2 - size / 2) +
    "h" +
    size +
    "v" +
    size +
    "h-" +
    size +
    "z"
  );
}).join("");

function between(box: DOMRect, target: DOMRect) {
  const x = target.left + target.width / 2 - box.left - box.width / 2;
  const y = target.top + target.height / 2 - box.top - box.height / 2;
  return (
    "translate3d(" +
    x +
    "px," +
    y +
    "px,0) scale(" +
    target.width / box.width +
    ")"
  );
}

export function Screens({ children }: { children: ReactNode }) {
  return <div className={s.group}>{children}</div>;
}

export function Shot({ id, caption, alt }: Entry) {
  const { entries, seen, open, current } = useContext(Gallery)!;
  const element = useRef<HTMLButtonElement>(null);
  const layer = useRef<HTMLCanvasElement>(null);
  const photo = useRef<HTMLImageElement>(null);
  const [state, setState] = useState<"loading" | "ready" | "failed">("loading");
  const [attempt, retry] = useState(0);
  const revealed = seen.has(id);
  useLayoutEffect(() => {
    entries.set(id, { id, caption, alt, element: element.current! });
    return () => {
      entries.delete(id);
    };
  }, [entries, id, caption, alt]);
  useLayoutEffect(() => {
    if (revealed) return;
    const img = photo.current!,
      canvas = layer.current!;
    let stopPeek: (() => void) | undefined;
    let frame = 0;
    function paint() {
      if (!img.naturalWidth || !canvas.clientWidth) return;
      stopPeek?.();
      stopPeek = lattice(canvas, img);
      setState("ready");
    }
    function redraw() {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(paint);
    }
    const unwatch = watchPalette(redraw);

    img.addEventListener("load", redraw);
    const resize = new ResizeObserver(redraw);
    resize.observe(img);
    window.addEventListener(imagesChanged, redraw);
    return () => {
      resize.disconnect();
      stopPeek?.();
      cancelAnimationFrame(frame);
      unwatch();
      img.removeEventListener("load", redraw);
      window.removeEventListener(imagesChanged, redraw);
    };
  }, [id, attempt, revealed]);
  function inspect(event: MouseEvent<HTMLButtonElement>) {
    if (state === "failed") {
      setState("loading");
      retry((n) => n + 1);
      return;
    }
    const box = event.currentTarget.getBoundingClientRect();
    const x = event.detail ? (event.clientX - box.left) / box.width : 0.5;
    const y = event.detail ? (event.clientY - box.top) / box.height : 0.5;
    open({
      entry: entries.get(id)!,
      origin: { x, y, columns: Number(layer.current!.dataset.columns), box },
    });
  }
  return (
    <figure className={s.figure}>
      <button
        ref={element}
        className={s.screen}
        aria-haspopup="dialog"
        data-viewing={current === id || undefined}
        aria-label={
          (state === "failed"
            ? "Retry screenshot · "
            : "Inspect screenshot · ") + caption
        }
        disabled={state === "loading" && !revealed}
        type="button"
        onClick={inspect}
      >
        <ProjectImage
          id={id}
          key={attempt}
          ref={photo}
          alt={alt}
          onError={() => setState("failed")}
        />
        <canvas ref={layer} aria-hidden="true" hidden={revealed} />
        {state !== "ready" && !revealed && (
          <ImagePlaceholder failed={state === "failed"} />
        )}
      </button>
      <figcaption>{caption}</figcaption>
    </figure>
  );
}

function Photo({ entry: { id, alt }, origin, clear }: Selection) {
  const source = images[id].light;
  const frame = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const photo = useRef<HTMLImageElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const point = useRef({ x: 0.5, y: 0.5 });
  const drag = useRef<{
    x: number;
    y: number;
    left: number;
    top: number;
  } | null>(null);
  const moved = useRef(false);
  const [zoom, setZoom] = useState(false);
  useEffect(() => {
    const img = photo.current!,
      layer = canvas.current!,
      node = button.current!;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      layer.hidden = true;
      return;
    }
    let flight: Animation | undefined, stop: (() => void) | undefined;
    function run() {
      const box = node.getBoundingClientRect();
      if (!box.width || !img.naturalWidth) return;
      layer.hidden = !!clear;
      if (!clear) stop = lattice(layer, img, origin);
      const from = origin.box;
      if (from) {
        flight = node.animate(
          [{ transform: between(box, from) }, { transform: "none" }],
          { duration: 300, easing: "cubic-bezier(.2,.8,.2,1)" },
        );
      }
    }
    layer.hidden = !!clear;
    if (img.complete) run();
    else img.addEventListener("load", run, { once: true });
    return () => {
      img.removeEventListener("load", run);
      stop?.();
      flight?.cancel();
    };
  }, [origin, clear]);
  useLayoutEffect(() => {
    if (!zoom) return;
    const el = frame.current!;
    el.scrollTo({
      left: point.current.x * el.scrollWidth - el.clientWidth / 2,
      top: point.current.y * el.scrollHeight - el.clientHeight / 2,
      behavior: "instant",
    });
  }, [zoom]);
  return (
    <div ref={frame} className={s.viewport} data-zoom={zoom}>
      <button
        type="button"
        ref={button}
        data-inspector=""
        className={s.photo}
        aria-label={zoom ? "Fit to screen" : "Zoom in"}
        style={{
          width: zoom
            ? source.width
            : "min(100%, calc(var(--room) * " +
              source.width / source.height +
              "))",
        }}
        onPointerDown={(e) => {
          moved.current = false;
          if (!zoom || e.pointerType === "touch") return;
          const el = frame.current!;
          drag.current = {
            x: e.clientX,
            y: e.clientY,
            left: el.scrollLeft,
            top: el.scrollTop,
          };
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          const start = drag.current;
          if (!start) return;
          const dx = e.clientX - start.x,
            dy = e.clientY - start.y;
          if (Math.hypot(dx, dy) > 4) moved.current = true;
          frame.current!.scrollTo(start.left - dx, start.top - dy);
        }}
        onLostPointerCapture={() => {
          drag.current = null;
        }}
        onClick={(e) => {
          if (e.detail && moved.current) return;
          const rect = e.currentTarget.getBoundingClientRect();
          point.current = e.detail
            ? {
                x: (e.clientX - rect.left) / rect.width,
                y: (e.clientY - rect.top) / rect.height,
              }
            : { x: 0.5, y: 0.5 };
          canvas.current!.hidden = true;
          setZoom(!zoom);
        }}
      >
        <ProjectImage
          id={id}
          ref={photo}
          alt={alt}
          loading="eager"
          draggable={false}
        />
        <canvas ref={canvas} aria-hidden="true" />
      </button>
    </div>
  );
}

function Viewer({
  entries,
  selected,
  open,
  close: dismiss,
}: {
  entries: Registered[];
  selected: Selection;
  open: (selection: Selection) => void;
  close: () => void;
}) {
  const modal = useRef<HTMLDialogElement>(null);
  const index = entries.findIndex((e) => e.id === selected.entry.id);
  function change(delta: number) {
    if (entries.length < 2 || modal.current?.hasAttribute("data-closing"))
      return;
    // Keep keyboard focus in the dialog when the focused image is replaced.
    if (document.activeElement?.closest("[data-zoom]"))
      modal.current?.focus({ preventScroll: true });
    const entry = entries[(index + delta + entries.length) % entries.length]!;
    open({
      entry,
      origin: {
        x: 0.5,
        y: 0.5,
        columns:
          Number(entry.element.querySelector("canvas")?.dataset.columns) ||
          selected.origin.columns,
      },
    });
  }
  useLayoutEffect(() => {
    const node = modal.current!;
    node.showModal();
    return () => node.close();
  }, []);
  function close() {
    const dialog = modal.current!;
    if (dialog.hasAttribute("data-closing")) return;
    const target = selected.entry.element;
    const photo = dialog.querySelector<HTMLButtonElement>("[data-inspector]")!;
    const initial = photo.getBoundingClientRect();
    let box = target.getBoundingClientRect();
    // Browsing to a different image can put its thumbnail outside the viewport.
    if (box.bottom <= 0 || box.top >= innerHeight) {
      target.scrollIntoView({
        block: "center",
        inline: "nearest",
        behavior: "instant",
      });
      box = target.getBoundingClientRect();
    }
    function finish() {
      if (!dialog.isConnected) return;
      dialog.close();
      dismiss();
      target.focus({ preventScroll: true });
    }
    if (
      !initial.width ||
      !box.width ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      finish();
      return;
    }
    dialog.dataset.closing = "";
    photo.getAnimations().forEach((animation) => animation.cancel());
    photo.querySelector("canvas")!.hidden = true;
    // Start from the current on-screen bounds, including a panned zoom or a
    // partially completed opening animation. The returning image stays clear.
    Object.assign(photo.style, {
      position: "fixed",
      left: initial.left + "px",
      top: initial.top + "px",
      width: initial.width + "px",
      minWidth: 0,
      height: initial.height + "px",
      margin: 0,
    });
    const flight = photo.animate(
      [{ transform: "none" }, { transform: between(initial, box) }],
      { duration: 300, easing: "cubic-bezier(.4,0,.2,1)", fill: "both" },
    );
    flight.onfinish = () => {
      // Keep the final transformed frame above the inline image for one
      // paint, so the top layer and the article never both hide the photo.
      dialog.dataset.settled = "";
      requestAnimationFrame(() => requestAnimationFrame(finish));
    };
  }
  const number = (n: number) => String(n).padStart(2, "0");
  return (
    <dialog
      className={s.viewer}
      ref={modal}
      aria-label="Screenshot viewer"
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
          e.preventDefault();
          change(e.key === "ArrowLeft" ? -1 : 1);
        }
      }}
      onClick={(e) => {
        if (
          e.target === e.currentTarget ||
          (e.target instanceof HTMLElement &&
            e.target.hasAttribute("data-zoom"))
        )
          close();
      }}
    >
      <div className={s.bar}>
        <span>
          {number(index + 1)} / {number(entries.length)}
        </span>
        <button onClick={close} aria-label="Close viewer">
          <svg viewBox="0 0 24 24">
            <path d="M4 4L20 20M4 20 20 4" />
          </svg>
        </button>
      </div>
      <Photo key={selected.entry.id} {...selected} />
      <div className={s.bottom}>
        {entries.length > 1 && (
          <button onClick={() => change(-1)} aria-label="Previous screenshot">
            <svg viewBox="0 0 24 24">
              <path d="M21 12H3m8-8-8 8 8 8" />
            </svg>
          </button>
        )}
        <span aria-live="polite">{selected.entry.caption}</span>
        {entries.length > 1 && (
          <button onClick={() => change(1)} aria-label="Next screenshot">
            <svg viewBox="0 0 24 24">
              <path d="M3 12h18m-8-8 8 8-8 8" />
            </svg>
          </button>
        )}
      </div>
    </dialog>
  );
}

export function Screenshots({ children }: { children: ReactNode }) {
  const [selected, setSelected] = useState<Selection | null>(null);
  const [seen, setSeen] = useState<Set<string>>(() => new Set());
  const entries = useMemo(() => new Map<string, Registered>(), []);
  useEffect(() => {
    const reset = () => setSeen(new Set());
    window.addEventListener(resetPreviews, reset);
    return () => window.removeEventListener(resetPreviews, reset);
  }, []);
  function open(next: Selection) {
    const { id } = next.entry;
    setSelected({ ...next, clear: seen.has(id) });
    if (!seen.has(id)) setSeen(new Set(seen).add(id));
  }
  return (
    <Gallery.Provider
      value={{ entries, open, seen, current: selected?.entry.id }}
    >
      {children}
      {selected && (
        <Viewer
          entries={Array.from(entries.values())}
          selected={selected}
          open={open}
          close={() => setSelected(null)}
        />
      )}
    </Gallery.Provider>
  );
}
