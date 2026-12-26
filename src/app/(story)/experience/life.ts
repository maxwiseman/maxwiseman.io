import { createPen } from "../holidays/pen";

const beat = 0.13; // seconds for each generation
const margin = 8; // cells past every edge, so gliders can leave
const longest = 1200; // generations

export type News = { generation: number; alive: number };

// Conway’s Game of Life, starting from the busiest days of the year. The
// squares keep the chart’s grid and spread over the rest of the page.
export function grow(
  chart: HTMLElement,
  levels: number[],
  tell: (news: News) => void,
  done: () => void,
) {
  const days = [...chart.querySelectorAll<HTMLElement>("[data-day]")];
  const page = chart.closest("main")!.parentElement!;
  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  canvas.style.cssText =
    "position:fixed;inset:0;width:100%;height:100%;z-index:11;pointer-events:none;mix-blend-mode:difference";
  page.append(canvas);
  const pen = createPen(canvas, "[data-day]");
  pen.resize();

  const first = days[0]!.getBoundingClientRect();
  const pitch = first.width;
  const { scrollWidth, scrollHeight } = document.documentElement;
  const startX = first.left + scrollX,
    startY = first.top + scrollY;
  const beforeX = Math.ceil(startX / pitch) + margin,
    beforeY = Math.ceil(startY / pitch) + margin;
  const columns = beforeX + Math.ceil((scrollWidth - startX) / pitch) + margin,
    rows = beforeY + Math.ceil((scrollHeight - startY) / pitch) + margin;
  const at = (x: number, y: number) =>
    Math.round(x / pitch - 0.5) +
    beforeX +
    columns * (Math.round(y / pitch - 0.5) + beforeY);

  let cells = new Uint8Array(columns * rows),
    next = new Uint8Array(columns * rows);
  const sizes = new Float32Array(columns * rows);
  // Enough of the year has to be alive to get going, but not so much that it
  // smothers itself.
  const cutoff = [...levels].sort((a, b) => b - a)[
    Math.floor(levels.length * 0.4)
  ]!;
  const inkOf = (level: number) => 0.8 * Math.sqrt(0.09 + 0.91 * level);
  const year: [cell: number, size: number][] = [];
  days.forEach((day) => {
    const level = levels[Number(day.dataset.day)]!;
    const box = day.getBoundingClientRect();
    const cell = at(
      box.left + box.width / 2 + scrollX - startX,
      box.top + box.height / 2 + scrollY - startY,
    );
    year.push([cell, inkOf(level)]);
    cells[cell] = level > cutoff && level > 0 ? 1 : 0;
    sizes[cell] = inkOf(level);
  });

  function evolve() {
    let alive = 0,
      sign = 7;
    next.fill(0);
    for (let j = 1; j < rows - 1; j++)
      for (let i = 1; i < columns - 1; i++) {
        const c = j * columns + i;
        const around =
          cells[c - columns - 1]! +
          cells[c - columns]! +
          cells[c - columns + 1]! +
          cells[c - 1]! +
          cells[c + 1]! +
          cells[c + columns - 1]! +
          cells[c + columns]! +
          cells[c + columns + 1]!;
        if (around === 3 || (around === 2 && cells[c])) {
          next[c] = 1;
          alive++;
          sign = (Math.imul(sign, 31) + c) | 0;
        }
      }
    [cells, next] = [next, cells];
    return { alive, sign };
  }

  // Draw more life with the pointer. A click leaves a glider.
  const events = new AbortController();
  const { signal } = events;
  let drawing = false,
    painted = -1;
  const cellUnder = (event: PointerEvent) =>
    at(event.pageX - startX, event.pageY - startY);
  function paint(
    cell: number,
    pattern: readonly (readonly [number, number])[],
  ) {
    for (const [i, j] of pattern) {
      const c = cell + i + j * columns;
      if (c > 0 && c < cells.length) cells[c] = 1;
    }
    recent.length = 0;
    settled = 0;
  }
  addEventListener(
    "pointerdown",
    (event) => {
      const { target } = event;
      if (event.button || !(target instanceof Element)) return;
      if (target.closest("a, button, input, [data-tuning]")) return;
      drawing = event.pointerType === "mouse";
      painted = cellUnder(event);
      const x = Math.random() < 0.5 ? 1 : -1,
        y = Math.random() < 0.5 ? 1 : -1;
      paint(
        painted,
        [
          [0, -1],
          [1, 0],
          [-1, 1],
          [0, 1],
          [1, 1],
        ].map(([i, j]) => [i! * x, j! * y] as const),
      );
    },
    { signal },
  );
  addEventListener(
    "pointermove",
    (event) => {
      if (!drawing) return;
      const cell = cellUnder(event);
      if (cell !== painted) paint(cell, [[0, 0]]);
      painted = cell;
    },
    { signal },
  );
  // Drawing over the words shouldn’t select them.
  addEventListener(
    "selectstart",
    (event) => {
      if (drawing) event.preventDefault();
    },
    { signal },
  );
  addEventListener("pointerup", () => (drawing = false), { signal });
  addEventListener("pointercancel", () => (drawing = false), { signal });
  addEventListener("keydown", (event) => event.key === "Escape" && stop(), {
    signal,
  });
  const observer = new ResizeObserver(() => {
    // A new layout moves every cell, so give the year back.
    if (Math.abs(days[0]!.getBoundingClientRect().width - pitch) > 0.5)
      finish();
    else pen.resize();
  });
  observer.observe(canvas);

  const recent: number[] = [];
  let id = 0,
    previous = 0,
    wait = 0.75,
    settled = 0,
    generation = 0,
    leaving = 0;
  function frame(now: number) {
    id = requestAnimationFrame(frame);
    const dt = previous ? Math.min(0.05, (now - previous) / 1000) : 0;
    previous = now;
    wait -= dt;
    if (!leaving && wait < 0) {
      wait = beat;
      const { alive, sign } = evolve();
      generation++;
      tell({ generation, alive });
      // Blinkers repeat every other time. Anything that has been seen lately
      // is going to stay that way.
      if (recent.includes(sign) || !alive) settled += beat;
      recent.push(sign);
      if (recent.length > 12) recent.shift();
      if (settled > 3.5 || generation >= longest) stop();
    }
    if (leaving) leaving += dt;
    pen.begin(now, dt);
    const grown = 1 - Math.exp(-dt * (leaving ? 7 : 16));
    for (let c = 0; c < sizes.length; c++) {
      const target = leaving ? 0 : cells[c]! * 0.8;
      // The year holds still for a moment before it starts to move.
      if (!generation && !leaving) continue;
      sizes[c]! += (target - sizes[c]!) * grown;
    }
    if (leaving)
      for (const [cell, size] of year)
        sizes[cell]! += size * grown * Math.min(1, leaving * 2.2);
    const left = startX - scrollX - beforeX * pitch,
      top = startY - scrollY - beforeY * pitch;
    const from = Math.max(0, Math.floor(-top / pitch)),
      to = Math.min(rows, Math.ceil((pen.height - top) / pitch));
    for (let j = from; j < to; j++)
      for (let i = margin; i < columns - margin; i++) {
        const size = sizes[j * columns + i]!;
        if (size > 0.04)
          pen.square(
            left + (i + 0.5) * pitch,
            top + (j + 0.5) * pitch,
            size * pitch,
          );
      }
    if (leaving > 1.1) finish();
  }
  function stop() {
    leaving ||= 0.0001;
  }
  function finish() {
    cancelAnimationFrame(id);
    events.abort();
    observer.disconnect();
    canvas.remove();
    done();
  }
  id = requestAnimationFrame(frame);
  return { stop, finish };
}
