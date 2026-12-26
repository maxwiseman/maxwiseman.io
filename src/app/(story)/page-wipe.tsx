"use client";

import Link from "next/link";
import { flushSync } from "react-dom";
import { usePathname, useRouter } from "next/navigation";
import {
  createContext,
  useContext,
  useLayoutEffect,
  useRef,
  type ComponentProps,
  type ReactNode,
} from "react";
import { previewSettings, type waveDefaults } from "./dev-settings";
import { checkers, cutPage } from "./extras/checkers";
import { gameToday } from "./live";
import { palette } from "./palette";
import "./page-wipe.css";

const Navigation = createContext<((href: string) => boolean) | null>(null);
export const PageWave = createContext<(update?: () => void) => void>((update) =>
  update?.(),
);

// The page boundary passes through the largest square in each column.
// Each cell stays at its own grid coordinate for the whole transition.
function wave(canvas: HTMLCanvasElement, settings: typeof waveDefaults) {
  const ctx = canvas.getContext("2d")!;
  const width = innerWidth,
    height = innerHeight,
    ratio = Math.min(devicePixelRatio, 2);
  const columns = Math.max(
    10,
    Math.round(
      ((width / Math.max(18, Math.max(width, height) / 48)) * 100) /
        settings.blocks,
    ),
  );
  const cell = width / columns,
    rows = Math.ceil(height / cell);
  canvas.width = Math.ceil(width * ratio);
  canvas.height = Math.ceil(height * ratio);
  ctx.scale(ratio, ratio);
  const oldInk = palette().ink;
  let newInk: string | undefined;
  const phase = Math.random() * Math.PI * 2;
  const offsets = Array.from(
    { length: columns },
    (_, i) =>
      Math.sin(i * 0.42 + phase) * 0.78 +
      Math.sin(i * 0.89) * 0.33 +
      1.9 * (Math.random() - 0.5),
  );
  const grain = Float32Array.from(
    { length: columns * rows },
    () => Math.random() - 0.5,
  );
  const variation = settings.variation / 100;
  const radius = Math.max(
    3,
    Math.min(rows * 0.47, (rows * 0.37 * settings.spread) / 100),
  );
  return (progress: number) => {
    newInk ??= palette().ink;
    const eased =
      progress < 0.5 ? 4 * progress ** 3 : 1 - 4 * (1 - progress) ** 3;
    const ease = progress + ((eased - progress) * settings.ramp) / 100;
    const padding = radius * 0.6;
    const envelope = Math.min(1, progress * 5, (1 - progress) * 5);
    const fade = envelope * envelope * (3 - 2 * envelope);
    const center = rows + padding - (rows + 2 * padding) * ease;
    const line = ["0 0"];
    ctx.clearRect(0, 0, width, height);
    for (let x = 0; x < columns; x++) {
      const front = center + offsets[x]! * variation;
      const y = Math.round((Math.floor(front) + 0.5) * cell);
      line.push(x * cell + "px " + y + "px", (x + 1) * cell + "px " + y + "px");
      for (
        let j = Math.max(0, Math.floor(front - radius * 1.3 - 1));
        j < Math.min(rows, front + radius * 1.3 + 1);
        j++
      ) {
        // The trailing squares take the new ink when the palette flips.
        ctx.fillStyle = j <= Math.floor(front) ? oldInk : newInk;
        const d = Math.abs(j + 0.5 - front);
        const noise = grain[j * columns + x]! * variation;
        const reach =
          radius *
          (1 + 0.24 * noise + 0.07 * variation * Math.sin(0.57 * x + phase));
        const t = Math.max(0, Math.min(1, (reach - d) / (reach - 0.68)));
        // A thin falloff begins well ahead of the page seam. Most of the
        // darkening is confined to the last few rows near the middle.
        const tail = 0.22 + 0.15 * noise;
        const side =
          cell *
          fade *
          (tail * t + (1 - tail) * Math.pow(t, settings.growth + 0.8 * noise));
        if (t === 1 && fade === 1) {
          // Fully grown neighbors share a pixel boundary, even at fractional DPR.
          const left = Math.floor(x * cell * ratio),
            top = Math.floor(j * cell * ratio);
          ctx.fillRect(
            left / ratio,
            top / ratio,
            (Math.ceil((x + 1) * cell * ratio) - left) / ratio,
            (Math.ceil((j + 1) * cell * ratio) - top) / ratio,
          );
        } else if (side > 0.45)
          ctx.fillRect(
            (x + 0.5) * cell - side / 2,
            (j + 0.5) * cell - side / 2,
            side,
            side,
          );
      }
    }
    cutPage(line);
  };
}

type Wipe = { release: () => void; cancel: () => void };

function begin(
  canvas: HTMLCanvasElement,
  update?: (done: () => void) => void,
): Wipe {
  const root = document.documentElement;
  const settings = previewSettings.wave;
  // Neyland Stadium’s end zones cross the page on a home game day.
  const game = gameToday();
  const duration = settings.duration * (game ? 1.35 : 1);
  const draw = (game ? checkers : wave)(canvas, settings);
  root.dataset.wiping = "";
  canvas.hidden = false;
  let frame = 0;
  let release = () => {};
  let timeout = 0;
  const transition = document.startViewTransition(
    () =>
      new Promise<void>((resolve) => {
        if (!update) {
          resolve();
          return;
        }
        release = resolve;
        timeout = window.setTimeout(resolve, 2200);
        update(resolve);
      }),
  );
  const finish = () => {
    clearTimeout(timeout);
    cancelAnimationFrame(frame);
    canvas.hidden = true;
    delete root.dataset.wiping;
    root.style.removeProperty("--page-edge");
  };
  transition.ready.then(
    () => {
      const hold = root.animate([{ opacity: 1 }, { opacity: 1 }], {
        pseudoElement: "::view-transition-group(root)",
        duration,
      });
      function tick() {
        const t = Math.min(1, Number(hold.currentTime) / duration);
        draw(t);
        if (t < 1) frame = requestAnimationFrame(tick);
      }
      tick();
    },
    () => {},
  );
  transition.finished.then(finish, finish);
  return {
    release: () => {
      clearTimeout(timeout);
      release();
    },
    cancel: () => {
      release();
      transition.skipTransition();
      finish();
    },
  };
}

export function PageWipe({ children }: { children: ReactNode }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const active = useRef<Wipe | null>(null);
  const path = usePathname(),
    router = useRouter();
  useLayoutEffect(() => {
    if (active.current) {
      window.scrollTo({ top: 0, behavior: "instant" });
      active.current.release();
      active.current = null;
    }
  }, [path]);
  useLayoutEffect(() => () => active.current?.cancel(), []);
  function navigate(href: string) {
    // Let Back restore the reader’s actual scroll position. A fragment would
    // send them all the way back to the heading after reading a project.
    if (location.hash === "#other-projects" && href.startsWith("/projects/")) {
      history.replaceState(
        history.state,
        "",
        location.pathname + location.search,
      );
    }
    const node = canvas.current;
    if (
      !node ||
      !document.startViewTransition ||
      path === href ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return false;
    if (!node.hidden) return true;
    active.current = begin(node, () => router.push(href, { scroll: false }));
    return true;
  }
  function wipe(update?: () => void) {
    const node = canvas.current;
    if (
      !node ||
      !document.startViewTransition ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      update?.();
      return;
    }
    if (!node.hidden) return;
    if (!update) {
      begin(node);
      return;
    }
    // In-place changes have no route commit to wait for and keep the
    // reader’s scroll position. Commit before the new view is captured.
    begin(node, (done) => {
      flushSync(update);
      done();
    });
  }
  return (
    <Navigation.Provider value={navigate}>
      <PageWave.Provider value={wipe}>{children}</PageWave.Provider>
      <canvas hidden className="page-wave" aria-hidden="true" ref={canvas} />
    </Navigation.Provider>
  );
}

type Props = Omit<ComponentProps<typeof Link>, "href" | "onNavigate"> & {
  href: string;
};
export function PageLink({ href, ...props }: Props) {
  const navigate = useContext(Navigation);
  return (
    <Link
      {...props}
      href={href}
      onNavigate={(e) => {
        if (href.startsWith("#")) {
          // A repeated click on the same fragment has no router update.
          if (location.hash === href) {
            e.preventDefault();
            document.getElementById(href.slice(1))?.scrollIntoView();
          }
          return;
        }
        if (navigate?.(href)) e.preventDefault();
      }}
    />
  );
}
