"use client";

import {
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type PointerEvent,
} from "react";
import { defaults, type Settings } from "./lattice/settings";
import type { StorySession } from "./debug-host";
import { ExtraControls } from "./extras/controls";
import { HolidayControls, useHolidayChoice } from "./holidays/controls";
import { PageWave } from "./page-wipe";
import s from "./tuning.module.css";

import {
  controls,
  readSettings,
  readWave,
  waveControls,
  waveDefaults,
  imageDefaults,
  imageControls,
  readImages,
  imagesChanged,
  resetPreviews,
  previewSettings,
} from "./dev-settings";
const scenes = [
  ["Introduction", "Falls asleep after a minute"],
  ["Today", "Click to separate the layers"],
  ["Laptop", "Type on it or slam the lid"],
  ["PC", "Flick the fans or take it apart"],
  ["Browser", "Click to play the game"],
  ["Flashcards", "Flip a card or throw it away"],
  ["Rocket", "Tip it over or launch it"],
] as const;

const features = [
  "Square lattice on 3D models",
  "Squares scale in from the bottom on load",
  "Ramped scroll and mouse tilt",
  "Portrait scroll limited to 6°",
  "Particle morphs between scenes",
  "Scroll pauses only during morphs",
  "WWDC lifetime calculation",
  "Skills and project links on slide two",
  "Mobile layout and reduced motion",
];
const tabs = ["Controls", "Holidays", "Extras", "Checklist"] as const;

type Point = { x: number; y: number };
function SliderTrack() {
  return (
    <svg
      viewBox="0 0 20 20"
      width="18"
      height="18"
      stroke="currentColor"
      fill="var(--paper)"
      strokeWidth="1.7"
      aria-hidden="true"
    >
      <path d="M1 5h18M1 15h18" />
      <rect x="5" y="3" width="4" height="4" />
      <rect x="12" y="13" width="4" height="4" />
    </svg>
  );
}

const pending: string[] = ["Automatic AI token updates"];
const projects = [
  "20 other projects with 3D models",
  "11 verified public previews",
  "Original colors for single-theme apps",
  "37 screenshots · 31 theme pairs",
  "Screenshots follow the site theme",
  "Project dates and source links",
  "Article-width images · 5 px blocks",
  "Minimum square size on blank areas",
  "Squares shrink as the cursor approaches",
  "Opened images stay revealed",
  "Close back into the article",
  "Subtle outline after reveal",
  "Loading placeholder",
  "Click to reveal in a lightbox",
  "Zoom, pan and browse screenshots",
  "Adjust image blocks and reveal",
  "Ascent · 6 Electron window captures",
  "Canvas V5 · 3 screenshots",
  "Overture · 3 screenshots",
  "GLASS Operator · 3 screenshots",
  "Science Bowl and Quotes · 1 each",
  "Driving Simulator · text only",
  "Seven featured projects",
  "Alternating rows on desktop",
  "Title and arrow hover only",
  "Mouse tilt across the window",
  "Article pages with model headers",
  "Clean headings without hash links",
];
const navigation = [
  "Résumé and one-page PDF",
  "Linked projects and two-column skills",
  "31 individual share cards",
  "Search metadata and sitemap",
  "Markdown résumé and project articles",
  "Experience summary and llms.txt",
  "Monospace titles and inline section labels",
  "System theme by default",
  "Dark Reader dynamic mode opt-out",
  "Navbar toggle with page wipe",
  "Toggle back to follow the system",
  "Back restores the project list",
  "Production debug hidden by default",
  "mw.debug() opens the panel",
  "Move and resize the debug panel",
  "Panel stays open between pages",
  "700 ms default, eased at both ends",
  "Wide field of small squares",
  "Steep growth at the wave center",
  "Adjust and preview the wipe",
  "Both pages visible during the wipe",
];
const festive = [
  "Eight holidays and my birthday on the visitor’s own clock",
  "A moving 3D model opens the story on each one",
  "Drag to spin, click for a trick",
  "Or a hat on the portrait instead",
  "Squares keep clear of the words",
  "Rocket launch sets off a surprise",
  "Christmas · snow to plow and a sleigh",
  "My birthday · trick candles and balloons",
  "New Year’s · fireworks and a midnight countdown",
  "Valentine’s Day · hearts to catch",
  "St. Patrick’s Day · one four-leaf clover",
  "Easter · six hidden eggs and a rabbit",
  "Independence Day · fireworks and a finale",
  "Halloween · bats asleep in the header",
  "Thanksgiving · a turkey that runs away",
  "Still models and eggs only with reduced motion",
  "Preview any holiday from this panel",
];
const extras = [
  "Seven models to flick, throw and tip over",
  "Laptop · Knoxville’s weather, sun and moon",
  "PC · the fifth rebuild has a screw left over",
  "Browser · a game to play",
  "Rocket · counts down to real launches",
  "Checkerboard wipe on home game days",
  "Five clicks knock the logo off",
  "Activity chart plays the Game of Life",
  "Portrait falls asleep after a minute",
  "404 page with a visitor",
  "mw.help() lists console commands",
  "Weather, launches and games from /today.json",
];
function FeatureGroup({
  items,
  title,
  waiting = false,
}: {
  items: string[];
  title: string;
  waiting?: boolean;
}) {
  if (!items.length) return null;
  return (
    <>
      <h3>{title}</h3>
      <ul>
        {items.map((text) => (
          <li key={text}>
            <i className={waiting ? s.pending : undefined} aria-hidden="true" />
            {text}
          </li>
        ))}
      </ul>
    </>
  );
}
function Checklist({ story }: { story?: StorySession }) {
  return (
    <div className={s.checklist}>
      <FeatureGroup title="In progress" items={pending} waiting />
      <FeatureGroup
        title="In preview · Experience"
        items={[
          "Technology grid",
          "Activity · 50% GitHub / 50% Codex and Claude Code tokens",
          "Inspect daily counts with hover, touch, or arrow keys",
        ]}
      />
      <FeatureGroup title="In preview · Extras" items={extras} />
      <FeatureGroup title="In preview · Holidays" items={festive} />
      <FeatureGroup title="In preview · Navigation" items={navigation} />
      <FeatureGroup title="In preview · Projects" items={projects} />
      <FeatureGroup title="In preview · Home" items={features} />
      {story && (
        <>
          <h3>Scenes · select to preview</h3>
          {scenes.map(([name, description], i) => (
            <button key={name} onClick={() => story.controller.jump(i)}>
              <i aria-hidden="true" />
              <span>
                {name}
                <small>{description}</small>
              </span>
              <span aria-hidden="true">↗</span>
            </button>
          ))}
        </>
      )}
    </div>
  );
}

function Progress({ controller, stage }: StorySession) {
  const range = useRef<HTMLInputElement>(null);
  const angle = useRef<HTMLOutputElement>(null);
  useEffect(() => {
    controller.watch((travel, rotation, flying) => {
      const slider = range.current;
      if (!slider || !angle.current) return;
      const value = Math.round(Math.abs(travel) * 1000);
      if (slider.valueAsNumber !== value) slider.valueAsNumber = value;
      if (slider.disabled !== flying) slider.disabled = flying;
      const label = flying ? "Morphing" : Math.round(rotation) + "°";
      if (angle.current.value !== label) {
        angle.current.value = label;
        slider.setAttribute("aria-valuetext", label);
      }
    });
    return () => controller.watch();
  }, [controller]);
  return (
    <label className={s.preview}>
      <span>
        {stage}
        <output ref={angle} aria-live="off">
          0°
        </output>
      </span>
      <input
        ref={range}
        type="range"
        min={0}
        max={1000}
        defaultValue={0}
        aria-label="Scrub current turn"
        onInput={(e) => controller.scrub(e.currentTarget.valueAsNumber / 1000)}
      />
    </label>
  );
}

export default function TuningPanel({
  story,
  open: requested,
  setOpen,
}: {
  story?: StorySession;
  open?: boolean;
  setOpen: (open: boolean) => void;
}) {
  const preview = useContext(PageWave);
  const controller = story?.controller;
  const [wave, setWave] = useState(readWave);
  const [images, setImages] = useState(readImages);
  const [holiday, setHoliday] = useHolidayChoice();
  useEffect(() => {
    try {
      const changed = Object.entries(images).filter(
        ([key, value]) =>
          imageDefaults[key as keyof typeof imageDefaults] !== value,
      );
      localStorage.setItem(
        "lattice.images",
        JSON.stringify(Object.fromEntries(changed)),
      );
    } catch {}
    previewSettings.images = images;
    window.dispatchEvent(new Event(imagesChanged));
    return () => {
      previewSettings.images = imageDefaults;
    };
  }, [images]);
  const [previewable, setPreviewable] = useState(false);
  useEffect(() => {
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () =>
      setPreviewable(!!document.startViewTransition && !reduced.matches);
    sync();
    reduced.addEventListener("change", sync);
    return () => reduced.removeEventListener("change", sync);
  }, []);
  useEffect(() => {
    try {
      const changed = Object.entries(wave).filter(
        ([key, value]) =>
          waveDefaults[key as keyof typeof waveDefaults] !== value,
      );
      localStorage.setItem(
        "lattice.wave",
        JSON.stringify(Object.fromEntries(changed)),
      );
    } catch {}
    previewSettings.wave = wave;
    return () => {
      previewSettings.wave = waveDefaults;
    };
  }, [wave]);
  const [savedOpen] = useState(() => {
    try {
      return sessionStorage.getItem("lattice.open") === "true";
    } catch {
      return false;
    }
  });
  const open = requested ?? savedOpen;
  const [tab, setTab] = useState(() => {
    try {
      const saved = Number(sessionStorage.getItem("lattice.tab"));
      return tabs[saved] ? saved : 0;
    } catch {
      return 0;
    }
  });
  const [values, setValues] = useState(readSettings);
  const [copy, setCopy] = useState("Copy settings");
  useEffect(() => {
    try {
      sessionStorage.setItem("lattice.tab", String(tab));
    } catch {}
  }, [tab]);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const node = trigger.current!;
    const dock = () =>
      node.toggleAttribute("data-docked", !story && window.scrollY > 30);
    dock();
    window.addEventListener("scroll", dock, { passive: true });
    return () => window.removeEventListener("scroll", dock);
  }, [story]);
  const drag = useRef<Point | null>(null);
  const resize = useRef<Point | null>(null);
  const resetCopy = useRef<number | undefined>(undefined);

  useEffect(() => {
    controller?.tune(values);
    try {
      const changed = Object.entries(values).filter(
        ([key, value]) => defaults[key as keyof Settings] !== value,
      );
      localStorage.setItem(
        "lattice.controls",
        JSON.stringify(Object.fromEntries(changed)),
      );
    } catch {
      /* The controls also work without persistent storage. */
    }
  }, [controller, values]);

  function move(x: number, y: number) {
    const el = root.current!;
    el.style.left =
      Math.max(8, Math.min(x, innerWidth - el.offsetWidth - 8)) + "px";
    el.style.top =
      Math.max(8, Math.min(y, innerHeight - el.offsetHeight - 8)) + "px";
  }
  function changeSize(width: number, height: number) {
    const panel = root.current!;
    panel.style.width =
      Math.min(width, innerWidth - panel.offsetLeft - 8) + "px";
    panel.style.height =
      Math.min(height, innerHeight - panel.offsetTop - 8) + "px";
  }
  function saveSize() {
    resize.current = null;
    const { offsetWidth: width, offsetHeight: height } = root.current!;
    try {
      sessionStorage.setItem("lattice.size", JSON.stringify({ width, height }));
    } catch {}
    savePosition();
  }
  function savePosition() {
    drag.current = null;
    const { offsetLeft: x, offsetTop: y } = root.current!;
    try {
      sessionStorage.setItem("lattice.position", JSON.stringify({ x, y }));
    } catch {}
  }
  function start(e: PointerEvent<HTMLButtonElement>) {
    if (e.button !== 0 || !e.isPrimary) return;
    const panel = root.current!;
    drag.current = {
      x: e.clientX - panel.offsetLeft,
      y: e.clientY - panel.offsetTop,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  }
  const close = useCallback(() => {
    setOpen(false);
    trigger.current?.focus({ preventScroll: true });
  }, [setOpen]);
  useLayoutEffect(() => {
    try {
      sessionStorage.setItem("lattice.open", String(open));
    } catch {}
    const key = (e: KeyboardEvent) => {
      if (e.altKey || e.metaKey || e.ctrlKey || e.repeat) return;
      if (e.key === "Escape" && open) close();
      if (e.code === "Backquote") {
        e.preventDefault();
        if (open) close();
        else setOpen(true);
      }
    };
    window.addEventListener("keydown", key);
    const panel = root.current!;
    try {
      const size = JSON.parse(sessionStorage.getItem("lattice.size") ?? "null");
      if (
        open &&
        size &&
        Number.isFinite(size.width) &&
        Number.isFinite(size.height)
      ) {
        panel.style.width = size.width + "px";
        panel.style.height = size.height + "px";
      }
      const saved = JSON.parse(
        sessionStorage.getItem("lattice.position") ?? "null",
      ) as Point | null;
      if (open && saved && Number.isFinite(saved.x) && Number.isFinite(saved.y))
        move(saved.x, saved.y);
    } catch {}
    const constrain = () => move(panel.offsetLeft, panel.offsetTop);
    const observer = new ResizeObserver(constrain);
    if (open) {
      observer.observe(panel);
      window.addEventListener("resize", constrain);
    }
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", constrain);
      window.removeEventListener("keydown", key);
    };
  }, [open, setOpen, close]);
  useEffect(() => () => clearTimeout(resetCopy.current), []);
  async function copySettings() {
    try {
      await navigator.clipboard.writeText(
        JSON.stringify(story ? values : { wave, images }, null, 2),
      );
      setCopy("Copied");
    } catch {
      setCopy("Copy failed");
    }
    clearTimeout(resetCopy.current);
    resetCopy.current = window.setTimeout(() => setCopy("Copy settings"), 1700);
  }
  return (
    <>
      <button
        className={s.trigger}
        ref={trigger}
        data-tuning=""
        aria-label="Toggle debug panel"
        aria-expanded={open}
        aria-controls="tuning"
        title="Toggle debug panel (`)"
        onClick={() => setOpen(!open)}
      >
        <SliderTrack />
        <span>Debug</span>
      </button>
      <div
        hidden={!open}
        data-tuning=""
        className={s.panel}
        role="dialog"
        aria-modal="false"
        aria-label="Lattice debug panel"
        id="tuning"
        ref={root}
      >
        <div className={s.bar}>
          <button
            className={s.grip}
            aria-label="Move debug panel"
            title="Drag or use arrow keys"
            onPointerDown={start}
            onLostPointerCapture={savePosition}
            onPointerMove={(e) => {
              if (
                drag.current &&
                e.currentTarget.hasPointerCapture(e.pointerId)
              )
                move(e.clientX - drag.current.x, e.clientY - drag.current.y);
            }}
            onKeyDown={(e) => {
              if (
                !["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(
                  e.key,
                )
              )
                return;
              e.preventDefault();
              const panel = root.current!;
              const amount = e.shiftKey ? 40 : 10;
              move(
                panel.offsetLeft +
                  amount *
                    (Number(e.key === "ArrowRight") -
                      Number(e.key === "ArrowLeft")),
                panel.offsetTop +
                  amount *
                    (Number(e.key === "ArrowDown") -
                      Number(e.key === "ArrowUp")),
              );
              savePosition();
            }}
          >
            <span>Lattice</span>
            <b aria-hidden="true" />
          </button>
          <button
            aria-label="Close debug panel"
            className={s.close}
            onClick={close}
          >
            <svg
              viewBox="0 0 20 20"
              width="18"
              height="18"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden="true"
            >
              <path d="M3 3l14 14M3 17 17 3" />
            </svg>
          </button>
        </div>
        <div
          className={s.tabs}
          role="tablist"
          aria-label="Debug"
          onKeyDown={(e) => {
            if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key))
              return;
            e.preventDefault();
            const step = e.key === "ArrowRight" ? 1 : tabs.length - 1;
            const target =
              e.key === "Home"
                ? 0
                : e.key === "End"
                  ? tabs.length - 1
                  : (tab + step) % tabs.length;
            setTab(target);
            e.currentTarget.querySelectorAll("button")[target]?.focus();
          }}
        >
          {tabs.map((name, i) => (
            <button
              key={name}
              id={"tab-" + i}
              role="tab"
              aria-selected={i === tab}
              tabIndex={i === tab ? 0 : -1}
              aria-controls={"pane-" + i}
              onClick={() => setTab(i)}
            >
              {name}
            </button>
          ))}
        </div>
        <div
          className={s.body}
          role="tabpanel"
          id="pane-0"
          aria-labelledby="tab-0"
          hidden={tab !== 0}
        >
          {open && tab === 0 && story && <Progress {...story} />}
          {story && !story.interactive && (
            <p>
              Motion limited by{" "}
              {story.controller.renderer === "Canvas 2D"
                ? "Canvas 2D"
                : "reduced motion"}
              .
            </p>
          )}
          {story &&
            controls.map(([key, label, min, max, step, unit]) => {
              const text =
                (step < 1 ? values[key].toFixed(1) : values[key]) + unit;
              return (
                <label key={key} className={s.field}>
                  <span>
                    {label}
                    <output>{text}</output>
                  </span>
                  <input
                    type="range"
                    aria-label={label}
                    min={min}
                    max={max}
                    step={step}
                    value={values[key]}
                    aria-valuetext={text}
                    onChange={(e) =>
                      setValues({
                        ...values,
                        [key]: e.currentTarget.valueAsNumber,
                      })
                    }
                  />
                </label>
              );
            })}
          {story ? (
            <label className={s.idle}>
              <input
                type="checkbox"
                checked={values.idle}
                onChange={(e) =>
                  setValues({ ...values, idle: e.target.checked })
                }
              />
              Idle motion
            </label>
          ) : (
            <>
              <h3 className={s.category}>Screenshots</h3>
              {imageControls.map(([key, label, min, max, step, unit]) => {
                const text = images[key] + unit;
                return (
                  <label key={key} className={s.field}>
                    <span>
                      {label}
                      <output>{text}</output>
                    </span>
                    <input
                      type="range"
                      aria-label={label}
                      min={min}
                      max={max}
                      step={step}
                      value={images[key]}
                      aria-valuetext={text}
                      onChange={(e) =>
                        setImages({
                          ...images,
                          [key]: e.currentTarget.valueAsNumber,
                        })
                      }
                    />
                  </label>
                );
              })}
              <button
                className={s.test}
                onClick={() => window.dispatchEvent(new Event(resetPreviews))}
              >
                Pixelate images again
              </button>
              <h3 className={s.category}>Page transition</h3>
              {waveControls.map(([key, label, min, max, step, unit]) => {
                const text = wave[key] + unit;
                return (
                  <label key={key} className={s.field}>
                    <span>
                      {label}
                      <output>{text}</output>
                    </span>
                    <input
                      type="range"
                      aria-label={label}
                      min={min}
                      max={max}
                      step={step}
                      value={wave[key]}
                      aria-valuetext={text}
                      onChange={(e) =>
                        setWave({
                          ...wave,
                          [key]: e.currentTarget.valueAsNumber,
                        })
                      }
                    />
                  </label>
                );
              })}
              {previewable ? (
                <button className={s.test} onClick={() => preview?.()}>
                  Preview wipe ↑
                </button>
              ) : (
                <p>
                  Page transitions are unavailable in this browser or motion
                  setting.
                </p>
              )}
            </>
          )}
        </div>
        <div
          className={s.body}
          role="tabpanel"
          id="pane-1"
          aria-labelledby="tab-1"
          hidden={tab !== 1}
        >
          <HolidayControls choice={holiday} setChoice={setHoliday} />
        </div>
        <div
          className={s.body}
          role="tabpanel"
          id="pane-2"
          aria-labelledby="tab-2"
          hidden={tab !== 2}
        >
          <ExtraControls story={story} />
        </div>
        <div
          className={s.body}
          role="tabpanel"
          id="pane-3"
          aria-labelledby="tab-3"
          hidden={tab !== 3}
        >
          <Checklist story={story} />
        </div>
        {tab === 0 && (
          <div className={s.footer}>
            <button
              onClick={() => {
                if (story) setValues({ ...defaults });
                else {
                  setWave({ ...waveDefaults });
                  setImages({ ...imageDefaults });
                }
              }}
            >
              Reset
            </button>
            <button onClick={copySettings} aria-live="polite">
              {copy}
            </button>
          </div>
        )}
        <button
          className={s.resize}
          aria-label="Resize debug panel"
          title="Drag or use arrow keys. Double-click to reset size."
          onPointerDown={(e) => {
            if (e.button !== 0 || !e.isPrimary) return;
            const panel = root.current!;
            resize.current = {
              x: panel.offsetWidth - e.clientX,
              y: panel.offsetHeight - e.clientY,
            };
            e.currentTarget.setPointerCapture(e.pointerId);
          }}
          onPointerMove={(e) => {
            if (
              resize.current &&
              e.currentTarget.hasPointerCapture(e.pointerId)
            ) {
              changeSize(
                e.clientX + resize.current.x,
                e.clientY + resize.current.y,
              );
            }
          }}
          onLostPointerCapture={saveSize}
          onDoubleClick={() => {
            const panel = root.current!;
            panel.style.width = panel.style.height = "";
            try {
              sessionStorage.removeItem("lattice.size");
            } catch {}
          }}
          onKeyDown={(e) => {
            if (
              !["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(
                e.key,
              )
            )
              return;
            e.preventDefault();
            const el = root.current!,
              step = e.shiftKey ? 40 : 10;
            changeSize(
              el.offsetWidth +
                step *
                  (Number(e.key === "ArrowRight") -
                    Number(e.key === "ArrowLeft")),
              el.offsetHeight +
                step *
                  (Number(e.key === "ArrowDown") - Number(e.key === "ArrowUp")),
            );
            saveSize();
          }}
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 20 20"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            aria-hidden="true"
          >
            <path d="M3 17L17 3M9 17l8-8M15 17l2-2" />
          </svg>
        </button>
      </div>
    </>
  );
}
