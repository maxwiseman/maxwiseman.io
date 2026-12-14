import { previewSettings } from "../dev-settings";
import { palette } from "../palette";
import { clamp } from "../lattice/mesh";

// Measure contrast against the paper so that a dark screenshot has light
// marks on dark paper. The underlying photograph always keeps its colors.
function sampleInk(
  source: HTMLImageElement,
  columns: number,
  rows: number,
  dark: boolean,
) {
  const sampler = document.createElement("canvas");
  sampler.width = columns;
  sampler.height = rows;
  const ctx = sampler.getContext("2d")!;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(source, 0, 0, columns, rows);
  const { data } = ctx.getImageData(0, 0, columns, rows);
  const ink = new Float32Array(columns * rows);
  let sum = 0;
  for (let i = 0; i < ink.length; i++) {
    const k = i * 4;
    const luma =
      (0.2126 * data[k]! + 0.7152 * data[k + 1]! + 0.0722 * data[k + 2]!) / 255;
    const level = dark ? luma : 1 - luma;
    sum += level;
    ink[i] = level;
  }
  const sparse = sum / ink.length < 0.35;
  for (let i = 0; i < ink.length; i++) {
    const value = ink[i]!;
    ink[i] = sparse
      ? 0.93 * Math.pow(clamp(value * 2.8), 0.43)
      : 0.96 * Math.pow(value, 1.3);
  }
  return ink;
}

// Snap tiny marks to device pixels so white space has an even texture.
// Use the resting size during animation to keep the center fixed.
function squareCenter(center: number, side: number) {
  if (side > 2.5) return center;
  return Math.round(center - side / 2) + side / 2;
}

export type Origin = { x: number; y: number; columns: number; box?: DOMRect };

// The thumbnail and the enlarged image share a grid, so each block has
// a corresponding position when the viewer opens.
export function lattice(
  canvas: HTMLCanvasElement,
  image: HTMLImageElement,
  origin?: Origin,
) {
  const settings = previewSettings.images;
  const ctx = canvas.getContext("2d")!;
  const scale = Math.min(devicePixelRatio, 2);
  const w = (canvas.width = Math.round(canvas.clientWidth * scale));
  const h = (canvas.height = Math.round(canvas.clientHeight * scale));
  const cols =
    origin?.columns ||
    Math.min(
      240,
      Math.max(18, Math.round(canvas.clientWidth / settings.pitch)),
    );
  const rows = Math.max(1, Math.round((h / w) * cols));
  const sx = w / cols,
    sy = h / rows;
  const colors = palette();
  const ink = sampleInk(image, cols, rows, colors.dark);
  ctx.fillStyle = colors.paper;
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = colors.ink;
  // Keep blank areas visible at rest. Both reveal effects scale from this
  // size so each square can still shrink all the way to zero.
  const minimumSide = (sx * settings.minimum) / 100;
  for (let i = 0; i < ink.length; i++) {
    const intensity =
      (settings.ink / 100) * Math.pow(ink[i]!, 100 / settings.contrast);
    const side = Math.max(minimumSide, sx * clamp(intensity));
    ink[i] = side;
    if (side > 0.28)
      ctx.fillRect(
        squareCenter(((i % cols) + 0.5) * sx, side) - side / 2,
        squareCenter((Math.floor(i / cols) + 0.5) * sy, side) - side / 2,
        side,
        side,
      );
  }
  canvas.dataset.columns = String(cols);
  if (!origin) return hoverPreview(canvas, ctx, ink, cols);
  const px = origin.x * w,
    py = origin.y * h;
  const far = Math.hypot(Math.max(px, w - px), Math.max(py, h - py));
  const base = document.createElement("canvas");
  base.width = w;
  base.height = h;
  base.getContext("2d")!.drawImage(canvas, 0, 0);
  const cells = Array.from(ink, (side, i) => {
    const x = i % cols,
      y = Math.floor(i / cols);
    const left = Math.round(x * sx),
      top = Math.round(y * sy);
    const cx = squareCenter((x + 0.5) * sx, side),
      cy = squareCenter((y + 0.5) * sy, side);
    const dx = cx - px,
      dy = cy - py,
      distance = Math.hypot(dx, dy);
    const noise = Math.random();
    const drift =
      (sx * (3 + 5 * noise) * settings.travel) / 100 / Math.max(1, distance);
    return {
      cx,
      cy,
      side,
      left,
      top,
      width: Math.round((x + 1) * sx) - left,
      height: Math.round((y + 1) * sy) - top,
      delay: (0.65 * distance) / far + 0.055 * noise,
      dx: (dx - 0.14 * dy) * drift,
      dy: (dy + 0.14 * dx) * drift,
    };
  });
  const moving: typeof cells = [];
  const start = performance.now();
  let frame = 0;
  function step(now: number) {
    const progress = (now - start) / settings.reveal;
    if (progress >= 1) {
      canvas.hidden = true;
      return;
    }
    ctx.drawImage(base, 0, 0);
    moving.length = 0;
    for (const cell of cells) {
      const t = (progress - cell.delay) / 0.29;
      if (t <= 0) continue;
      ctx.clearRect(cell.left, cell.top, cell.width, cell.height);
      if (t < 1 && cell.side > 0.28) moving.push(cell);
    }
    for (const cell of moving) {
      const t = (progress - cell.delay) / 0.29;
      const side = (1 - t * t) * cell.side;
      ctx.fillRect(
        cell.cx + t * t * cell.dx - side / 2,
        cell.cy + t * t * cell.dy - side / 2,
        side,
        side,
      );
    }
    frame = requestAnimationFrame(step);
  }
  canvas.hidden = false;
  frame = requestAnimationFrame(step);
  return () => {
    cancelAnimationFrame(frame);
    canvas.hidden = true;
  };
}

// Keep each square anchored to the grid. The paper under it shrinks too,
// so the image shows through the gaps without fading the ink.
function hoverPreview(
  canvas: HTMLCanvasElement,
  ctx: CanvasRenderingContext2D,
  ink: Float32Array,
  cols: number,
) {
  const rows = ink.length / cols;
  const sx = canvas.width / cols,
    sy = canvas.height / rows;
  const { paper, ink: color } = palette();
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const base = document.createElement("canvas");
  const active = new Map<number, { amount: number; released: number }>();
  let x = 0,
    y = 0,
    radius = 0;
  let frame = 0,
    last = 0;

  function draw(now: number) {
    frame = 0;
    const elapsed = Math.max(0, now - last);
    last = now;
    ctx.drawImage(base, 0, 0);
    let moving = false;

    for (const [index, cell] of active) {
      const col = index % cols,
        row = Math.floor(index / cols);
      const cx = squareCenter((col + 0.5) * sx, ink[index]!),
        cy = squareCenter((row + 0.5) * sy, ink[index]!);
      const distance = Math.hypot(cx - x, cy - y);
      const target = radius ? clamp((1 - distance / radius) / 0.72) : 0;
      if (reduced.matches) {
        cell.amount = target;
      } else if (target >= cell.amount) {
        cell.amount = Math.min(target, cell.amount + elapsed / 65);
        cell.released = 0;
      } else {
        // Each cell holds its smallest size briefly before growing back.
        if (!cell.released) cell.released = now;
        const growth = Math.min(elapsed, Math.max(0, now - cell.released - 95));
        cell.amount = Math.max(target, cell.amount - growth / 185);
      }
      if (cell.amount !== target) moving = true;
      if (!cell.amount) {
        if (!target) active.delete(index);
        continue;
      }

      const t = cell.amount;
      const scale = 1 - t * t * (3 - 2 * t);
      const left = Math.round(col * sx),
        top = Math.round(row * sy);
      const width = Math.round((col + 1) * sx) - left;
      const height = Math.round((row + 1) * sy) - top;
      ctx.clearRect(left, top, width, height);
      if (!scale) continue;
      ctx.fillStyle = paper;
      ctx.fillRect(
        left + (width * (1 - scale)) / 2,
        top + (height * (1 - scale)) / 2,
        width * scale,
        height * scale,
      );
      const side = ink[index]! * scale;
      ctx.fillStyle = color;
      ctx.fillRect(cx - side / 2, cy - side / 2, side, side);
    }
    if (moving) frame = requestAnimationFrame(draw);
    else if (!active.size) base.width = 0;
  }

  function schedule() {
    if (frame || !active.size) return;
    last = performance.now();
    frame = requestAnimationFrame(draw);
  }

  let pointer: PointerEvent | undefined;
  function track() {
    if (!pointer) return;
    const box = canvas.getBoundingClientRect();
    const dx = pointer.clientX - box.left;
    const dy = pointer.clientY - box.top;
    const reach = Math.min(box.width * 0.22, 96);
    // Include the space outside the image so the first row of squares
    // meets the very edge of the falloff as the pointer approaches.
    if (
      !box.width ||
      !box.height ||
      Math.hypot(
        Math.max(0, -dx, dx - box.width),
        Math.max(0, -dy, dy - box.height),
      ) >= reach
    ) {
      if (radius) {
        radius = 0;
        schedule();
      }
      return;
    }
    if (!active.size) {
      base.width = canvas.width;
      base.height = canvas.height;
      base.getContext("2d")!.drawImage(canvas, 0, 0);
    }
    x = (dx * canvas.width) / box.width;
    y = (dy * canvas.height) / box.height;
    radius = (reach * canvas.width) / box.width;
    const left = Math.max(0, Math.floor((x - radius) / sx));
    const right = Math.min(cols, Math.ceil((x + radius) / sx));
    const top = Math.max(0, Math.floor((y - radius) / sy));
    const bottom = Math.min(rows, Math.ceil((y + radius) / sy));
    for (let row = top; row < bottom; row++) {
      for (let col = left; col < right; col++) {
        const index = row * cols + col;
        if (!active.has(index)) active.set(index, { amount: 0, released: 0 });
      }
    }
    schedule();
  }

  function move(event: PointerEvent) {
    if (event.pointerType !== "mouse") return;
    pointer = event;
    track();
  }
  function leave() {
    pointer = undefined;
    radius = 0;
    if (active.size) schedule();
  }
  window.addEventListener("pointermove", move);
  window.addEventListener("scroll", track);
  window.addEventListener("blur", leave);
  document.addEventListener("pointerleave", leave);
  window.addEventListener("pointercancel", leave);
  return () => {
    cancelAnimationFrame(frame);
    window.removeEventListener("pointermove", move);
    window.removeEventListener("scroll", track);
    window.removeEventListener("blur", leave);
    document.removeEventListener("pointerleave", leave);
    window.removeEventListener("pointercancel", leave);
  };
}
