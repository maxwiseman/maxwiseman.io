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
  for (let i = 0; i < ink.length; i++) {
    const side =
      sx *
      clamp((settings.ink / 100) * Math.pow(ink[i]!, 100 / settings.contrast));
    ink[i] = side;
    if (side > 0.28)
      ctx.fillRect(
        ((i % cols) + 0.5) * sx - side / 2,
        (Math.floor(i / cols) + 0.5) * sy - side / 2,
        side,
        side,
      );
  }
  canvas.dataset.columns = String(cols);
  if (!origin) return;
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
    const cx = (x + 0.5) * sx,
      cy = (y + 0.5) * sy;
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
