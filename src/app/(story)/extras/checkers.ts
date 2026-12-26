import type { waveDefaults } from "../dev-settings";
import { palette } from "../palette";

// Everything above this line is still the old page.
export function cutPage(line: string[]) {
  document.documentElement.style.setProperty(
    "--page-edge",
    "polygon(" + [...line, "100% 0"].join(",") + ")",
  );
}

// A band of checkerboard sweeps up the page. Half of its squares are paper, so
// together they hide the seam between the two pages.
export function checkers(
  canvas: HTMLCanvasElement,
  settings: typeof waveDefaults,
) {
  const ctx = canvas.getContext("2d")!;
  const width = innerWidth,
    height = innerHeight,
    ratio = Math.min(devicePixelRatio, 2);
  const columns = Math.max(8, Math.round(width / Math.max(44, width / 22)));
  const cell = width / columns,
    rows = Math.ceil(height / cell);
  canvas.width = Math.ceil(width * ratio);
  canvas.height = Math.ceil(height * ratio);
  ctx.scale(ratio, ratio);
  // Keep the first page’s colors, so a theme change doesn’t swap the squares.
  const { ink, paper } = palette();
  const phase = Math.random() * Math.PI * 2;
  const solid = 1.6,
    reach = solid + 1.7;
  const snap = (n: number) => Math.round(n * ratio) / ratio;
  return (progress: number) => {
    const eased = progress * progress * (3 - 2 * progress);
    const ease = progress + ((eased - progress) * settings.ramp) / 100;
    // The band starts and ends out of sight.
    const center = rows + reach + 1 - (rows + 2 * reach + 2) * ease;
    const line = ["0 0"];
    ctx.clearRect(0, 0, width, height);
    for (let x = 0; x < columns; x++) {
      // It ripples like a flag.
      const front = center + 0.62 * Math.sin(x * 0.42 + phase + progress * 5);
      const y = (Math.floor(front) + 0.5) * cell;
      line.push(x * cell + "px " + y + "px", (x + 1) * cell + "px " + y + "px");
      const first = Math.max(0, Math.floor(front - reach)),
        last = Math.min(rows, front + reach + 1);
      for (let j = first; j < last; j++) {
        const t = Math.max(
          0,
          Math.min(1, (reach - Math.abs(j + 0.5 - front)) / (reach - solid)),
        );
        const side = cell * t * t * (3 - 2 * t);
        if (side < 0.5) continue;
        ctx.fillStyle = (x + j) % 2 ? ink : paper;
        const left = snap((x + 0.5) * cell - side / 2),
          top = snap((j + 0.5) * cell - side / 2);
        ctx.fillRect(
          left,
          top,
          snap((x + 0.5) * cell + side / 2) - left,
          snap((j + 0.5) * cell + side / 2) - top,
        );
      }
    }
    cutPage(line);
  };
}
