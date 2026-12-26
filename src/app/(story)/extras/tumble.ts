import { monogram } from "../mark";
import { palette } from "../palette";

const across = 15,
  down = 6; // squares in the monogram
const gravity = 2100;
const grasp = 44; // CSS pixels around the pointer

type Loose = {
  // Its place in the logo.
  i: number;
  j: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  // Seconds left to play before it heads home.
  patience: number;
  state: "loose" | "held" | "walking" | "climbing" | "home";
  hold: { x: number; y: number };
};

let falling = false;
const mark = () => document.querySelector<SVGElement>("[data-logo] svg");
const between = (a: number, b: number) => a + Math.random() * (b - a);

// The logo comes apart into the squares it’s made of. Push them, pick them up
// and throw them. Left alone, they walk back and climb into place.
export function tumble() {
  if (falling || !mark()) return false;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  falling = true;
  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  canvas.style.cssText =
    "position:fixed;inset:0;width:100%;height:100%;z-index:12;pointer-events:none";
  document.body.append(canvas);
  const ctx = canvas.getContext("2d")!;
  const root = document.documentElement;
  const events = new AbortController();
  const { signal } = events;
  let width = 0,
    height = 0;
  function resize() {
    const ratio = Math.min(devicePixelRatio, 2);
    width = innerWidth;
    height = innerHeight;
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  }
  resize();

  // The next page has a logo of its own, so find it again every time.
  function slot({ i, j }: Loose) {
    const box = mark()?.getBoundingClientRect();
    const side = box ? box.width / across : 4;
    return {
      x: (box?.left ?? 24) + (i + 0.5) * side,
      y: (box?.top ?? -40) + (j + 0.5) * side,
      side,
    };
  }
  const shape = new Path2D(monogram);
  const squares: Loose[] = [];
  const full = Math.max(11, Math.min(17, width / 90));
  for (let j = 0; j < down; j++)
    for (let i = 0; i < across; i++) {
      // The path is in monogram units, whatever the canvas is scaled to.
      ctx.save();
      ctx.resetTransform();
      const solid = ctx.isPointInPath(shape, i + 0.5, j + 0.5);
      ctx.restore();
      if (!solid) continue;
      const square: Loose = {
        i,
        j,
        x: 0,
        y: 0,
        vx: between(-60, 190) + (i - 7) * 14,
        vy: between(-330, -90) - j * 12,
        size: 0,
        patience: between(6, 8),
        state: "loose",
        hold: { x: 0, y: 0 },
      };
      const { x, y, side } = slot(square);
      Object.assign(square, { x, y, size: side });
      squares.push(square);
    }
  root.setAttribute("data-tumbling", "");

  const pointer = { x: -999, y: -999, vx: 0, vy: 0, at: 0 };
  let gripping = false,
    swallow = false;
  function follow(event: PointerEvent) {
    const { clientX: x, clientY: y, timeStamp: at } = event;
    const seconds = Math.max(6, at - pointer.at) / 1000;
    if (pointer.x > -900) {
      pointer.vx += ((x - pointer.x) / seconds - pointer.vx) * 0.5;
      pointer.vy += ((y - pointer.y) / seconds - pointer.vy) * 0.5;
    }
    Object.assign(pointer, { x, y, at });
  }
  function grab(event: PointerEvent) {
    follow(event);
    swallow = false;
    for (const square of squares) {
      const dx = square.x - pointer.x,
        dy = square.y - pointer.y;
      if (square.state === "home" || Math.hypot(dx, dy) > grasp) continue;
      square.state = "held";
      square.hold = { x: dx * 0.8, y: dy * 0.8 };
      gripping = true;
    }
    if (!gripping) return;
    // This press is for the squares, not for whatever is under them.
    swallow = true;
    event.preventDefault();
    event.stopPropagation();
  }
  function letGo(event: PointerEvent) {
    if (event.timeStamp - pointer.at > 90) pointer.vx = pointer.vy = 0;
    gripping = false;
    for (const square of squares)
      if (square.state === "held") {
        square.state = "loose";
        square.vx = pointer.vx * between(0.75, 1);
        square.vy = pointer.vy * between(0.75, 1);
        square.patience = between(4.5, 6.5);
      }
    if (event.pointerType !== "mouse") pointer.x = pointer.y = -999;
  }
  const early = { capture: true, signal };
  addEventListener("pointermove", follow, { passive: true, signal });
  addEventListener("pointerdown", grab, early);
  addEventListener("pointerup", letGo, early);
  addEventListener("pointercancel", letGo, early);
  addEventListener(
    "click",
    (event) => {
      if (!swallow) return;
      swallow = false;
      event.preventDefault();
      event.stopPropagation();
    },
    early,
  );
  // A finger that has hold of a square shouldn’t scroll the page as well.
  addEventListener(
    "touchmove",
    (event) => {
      if (gripping && event.cancelable) event.preventDefault();
    },
    { passive: false, ...early },
  );
  addEventListener("resize", resize, { signal });

  function bump(a: Loose, b: Loose) {
    const reach = (a.size + b.size) / 2;
    const dx = b.x - a.x,
      dy = b.y - a.y;
    const px = reach - Math.abs(dx),
      py = reach - Math.abs(dy);
    if (px <= 0 || py <= 0) return;
    const held = (s: Loose) => (s.state === "held" ? 0 : 1);
    const share = held(a) + held(b);
    if (!share) return;
    if (px < py) {
      const way = dx < 0 ? -1 : 1;
      a.x -= (way * px * held(a)) / share;
      b.x += (way * px * held(b)) / share;
      const speed = b.vx - a.vx;
      if (speed * way < 0) {
        a.vx += speed * 0.6 * held(a);
        b.vx -= speed * 0.6 * held(b);
      }
    } else {
      const way = dy < 0 ? -1 : 1;
      a.y -= (way * py * held(a)) / share;
      b.y += (way * py * held(b)) / share;
      const speed = b.vy - a.vy;
      if (speed * way < 0) {
        a.vy += speed * 0.56 * held(a);
        b.vy -= speed * 0.56 * held(b);
      }
      // Squares resting on each other rub to a stop.
      const rub = (b.vx - a.vx) * 0.08;
      a.vx += rub;
      b.vx -= rub;
    }
  }

  function step(dt: number) {
    const loose = squares.filter(
      ({ state }) => state === "loose" || state === "held",
    );
    for (const s of loose) {
      s.size += (full - s.size) * (1 - Math.exp(-dt * 7));
      if (s.state === "held") {
        s.vx = (pointer.x + s.hold.x - s.x) * 22;
        s.vy = (pointer.y + s.hold.y - s.y) * 22;
        s.patience = 5;
      } else {
        s.vy += gravity * dt;
        s.patience -= dt;
      }
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      const half = s.size / 2;
      if (s.y > height - half) {
        s.y = height - half;
        s.vy *= s.vy > 130 ? -0.38 : 0;
        s.vx *= Math.exp(-dt * 7);
      }
      if (s.x < half || s.x > width - half) {
        s.x = Math.max(half, Math.min(width - half, s.x));
        s.vx *= -0.45;
      }
    }
    for (let a = 0; a < loose.length; a++)
      for (let b = a + 1; b < loose.length; b++) bump(loose[a]!, loose[b]!);
  }

  function frame(s: Loose, dt: number) {
    const target = slot(s);
    const dx = s.x - pointer.x,
      dy = s.y - pointer.y;
    const near = Math.hypot(dx, dy);
    const speed = Math.hypot(pointer.vx, pointer.vy);
    // A passing pointer sweeps them along, even off the ladder.
    if (s.state !== "home" && s.state !== "held" && near < 34 && speed > 90) {
      s.vx += (pointer.vx * 0.9 - s.vx) * Math.min(1, dt * 16);
      s.vy += (pointer.vy * 0.9 - 120 - s.vy) * Math.min(1, dt * 16);
      s.state = "loose";
      s.patience = between(4, 6);
    }
    if (s.state === "loose" && s.patience < 0 && Math.abs(s.vy) < 30)
      s.state = "walking";
    const pace = Math.max(520, width * 0.55) * dt;
    if (s.state === "walking") {
      const way = target.x - s.x;
      s.x += Math.sign(way) * Math.min(Math.abs(way), pace);
      // Little steps along the floor.
      const floor = height - full / 2;
      s.y += (floor - Math.abs(Math.sin(s.x * 0.11)) * 7 - s.y) * 0.4;
      if (Math.abs(way) < 1) s.state = "climbing";
    } else if (s.state === "climbing") {
      const left = s.y - target.y;
      const hop = 0.55 + 0.75 * Math.abs(Math.sin(s.y * 0.045 + s.j));
      s.x = target.x;
      s.y -= Math.sign(left) * Math.min(Math.abs(left), pace * 1.25 * hop);
      const closeness = Math.min(1, Math.abs(left) / 160);
      s.size = target.side + (full - target.side) * closeness;
      if (Math.abs(left) < 1) s.state = "home";
    } else if (s.state === "home")
      Object.assign(s, { x: target.x, y: target.y, size: target.side });
  }

  let previous = performance.now();
  function draw(now: number) {
    const dt = Math.min(0.04, (now - previous) / 1000);
    previous = now;
    for (let i = 0; i < 3; i++) step(dt / 3);
    for (const square of squares) frame(square, dt);
    pointer.vx *= Math.exp(-dt * 9);
    pointer.vy *= Math.exp(-dt * 9);
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = palette().ink;
    for (const { x, y, size, state } of squares) {
      // Close the hairline gaps once they’re back in the logo.
      const side = state === "home" ? size + 0.35 : size - 1;
      ctx.fillRect(x - side / 2, y - side / 2, side, side);
    }
    if (squares.every(({ state }) => state === "home")) {
      events.abort();
      canvas.remove();
      root.removeAttribute("data-tumbling");
      falling = false;
      return;
    }
    requestAnimationFrame(draw);
  }
  requestAnimationFrame(draw);
  return true;
}
