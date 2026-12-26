import { isDark } from "../palette";
import type { Art } from "./sprites";

export type Show = {
  frame: (dt: number) => void;
  tap?: (x: number, y: number) => void;
  // True while the pointer is over something worth catching.
  catches?: (x: number, y: number) => boolean;
  surprise: () => void;
  stop?: () => void;
};
export type MakeShow = (pen: Pen) => Show;
export type Pen = ReturnType<typeof createPen>;

export const between = (a: number, b: number) => a + Math.random() * (b - a);
export const pick = <T>(list: readonly T[]) =>
  list[Math.floor(Math.random() * list.length)]!;
export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const smooth = (x: number) => {
  const t = clamp(x);
  return t * t * (3 - 2 * t);
};

type Box = { left: number; top: number; right: number; bottom: number };
type Stroke = {
  flip?: boolean;
  angle?: number;
  // Turn the drawing around its vertical axis, from 1 to -1.
  turn?: number;
  size?: number;
  // Stay visible across words. Only a surprise should do this.
  loud?: boolean;
};

// Name anything the squares may cross in `open`.
export function createPen(canvas: HTMLCanvasElement, open = "[data-figure]") {
  const ctx = canvas.getContext("2d")!;
  const page = canvas.parentElement!;
  let words: (Text | Element)[] = [];
  let boxes: Box[] = [];
  let read = -Infinity,
    measured = -Infinity,
    scroll = window.scrollY,
    presence = 0;

  const pen = {
    width: 0,
    height: 0,
    // Two sizes of square: one for weather, and one for small creatures.
    cell: 5,
    small: 3,
    home: false,
    // The end of the page, which can be far below the window.
    ground: 0,
    // Where a creature can stand right now.
    floor: 0,
    scrolled: 0,
    pointer: { x: -999, y: -999, vx: 0, vy: 0, active: false },

    // The type stays calm. Squares shrink to nothing as they reach a word.
    quiet(x: number, y: number) {
      let nearest = 28;
      for (const { left, top, right, bottom } of boxes) {
        const dy = y < top ? top - y : y > bottom ? y - bottom : 0;
        if (dy >= nearest) continue;
        const dx = x < left ? left - x : x > right ? x - right : 0;
        const d = Math.hypot(dx, dy);
        if (d < nearest) nearest = d;
      }
      return smooth((nearest - 6) / 22);
    },
    square(x: number, y: number, side: number, loud = false) {
      if (
        x < -side ||
        y < -side ||
        x > pen.width + side ||
        y > pen.height + side
      )
        return;
      const size = side * presence * (loud ? 1 : pen.quiet(x, y));
      if (size > 0.45) ctx.fillRect(x - size / 2, y - size / 2, size, size);
    },
    // Squares stay upright while the drawing they belong to turns.
    draw(art: Art, x: number, y: number, pitch: number, stroke: Stroke = {}) {
      const { flip, angle = 0, turn = 1, size = 1, loud } = stroke;
      const c = Math.cos(angle),
        s = Math.sin(angle);
      const across = (flip ? -1 : 1) * turn * pitch * size,
        down = pitch * size;
      const mx = (art[0]!.length - 1) / 2,
        my = (art.length - 1) / 2;
      const reach = Math.hypot(mx + 1, my + 1) * down;
      if (
        x < -reach ||
        y < -reach ||
        x > pen.width + reach ||
        y > pen.height + reach
      )
        return;
      for (let j = 0; j < art.length; j++) {
        const row = art[j]!;
        for (let i = 0; i < row.length; i++) {
          const ink = row.charCodeAt(i) - 48;
          if (ink <= 0) continue;
          const a = (i - mx) * across,
            b = (j - my) * down;
          pen.square(
            x + a * c - b * s,
            y + b * c + a * s,
            (down * ink) / 10,
            loud,
          );
        }
      }
    },
    // Find open paper for something that needs room.
    clearing(low = 0.12, high = 0.62) {
      let best = { x: pen.width / 2, y: pen.height / 3 },
        most = -1;
      for (let i = 0; i < 26; i++) {
        const x = between(0.07, 0.93) * pen.width,
          y = between(low, high) * pen.height;
        let room = 130;
        for (const { left, top, right, bottom } of boxes)
          room = Math.min(
            room,
            Math.hypot(
              Math.max(left - x, 0, x - right),
              Math.max(top - y, 0, y - bottom),
            ),
          );
        room += between(0, 50);
        if (room > most) {
          most = room;
          best = { x, y };
        }
      }
      return best;
    },
  };

  function measure(now: number) {
    const height = window.scrollY;
    pen.scrolled = pen.home ? 0 : height - scroll;
    const moved = height !== scroll;
    scroll = height;
    if (now - read > 600) {
      read = now;
      words = [
        ...page.querySelectorAll(`svg, img, input, button:not(${open})`),
      ];
      const text = document.createTreeWalker(page, NodeFilter.SHOW_TEXT);
      while (text.nextNode())
        if (text.currentNode.nodeValue!.trim())
          words.push(text.currentNode as Text);
      pen.home = !!page.querySelector("[data-figure]");
      measured = -Infinity;
    }
    if (now - measured > 300 || (moved && now - measured > 40)) {
      measured = now;
      boxes = [];
      const range = document.createRange();
      for (const word of words) {
        if (!word.isConnected) continue;
        if (word instanceof Text) range.selectNodeContents(word);
        const { left, top, right, bottom } = (
          word instanceof Text ? range : word
        ).getBoundingClientRect();
        if (right > left && bottom > -40 && top < pen.height + 40)
          boxes.push({ left, top, right, bottom });
      }
      pen.ground = pen.home
        ? pen.height
        : document.documentElement.scrollHeight - height;
    } else if (!pen.home) pen.ground -= pen.scrolled;
    pen.floor = Math.min(pen.ground, pen.height);
  }
  return Object.assign(pen, {
    resize() {
      const ratio = Math.min(window.devicePixelRatio, 2);
      pen.width = canvas.clientWidth;
      pen.height = canvas.clientHeight;
      canvas.width = Math.round(pen.width * ratio);
      canvas.height = Math.round(pen.height * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      pen.cell = clamp(pen.width / 250, 3.8, 6.4);
      pen.small = clamp(Math.min(pen.width / 460, pen.height / 325), 2, 3);
      measured = -Infinity;
    },
    begin(now: number, dt: number) {
      ctx.clearRect(0, 0, pen.width, pen.height);
      // The canvas blends by difference. These two values land on the ink
      // color over plain paper, and on the paper color over solid ink.
      ctx.fillStyle = isDark() ? "#ffffff" : "#ebebeb";
      presence = Math.min(1, presence + dt / 0.8);
      measure(now);
      const { pointer } = pen;
      const slow = Math.exp(-dt * 9);
      pointer.vx *= slow;
      pointer.vy *= slow;
    },
  });
}

type Spark = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  side: number;
  life: number;
  gravity: number;
  drag: number;
  loud: boolean;
  age: number;
  // Gather into a drawing before letting go.
  from?: { x: number; y: number };
  to?: { x: number; y: number };
  gather: number;
  hold: number;
};
export function createSparks(pen: Pen) {
  let list: Spark[] = [];
  function add(spark: Partial<Spark> & { x: number; y: number }) {
    if (list.length > 2200) return;
    list.push({
      vx: 0,
      vy: 0,
      side: pen.cell * 0.7,
      life: 1,
      gravity: 160,
      drag: 1.2,
      loud: false,
      age: 0,
      gather: 0,
      hold: 0,
      ...spark,
    });
  }
  return {
    add,
    burst(x: number, y: number, n: number, speed: number, more = {}) {
      for (let i = 0; i < n; i++) {
        const a = between(0, Math.PI * 2),
          v = speed * Math.sqrt(between(0.08, 1));
        add({
          x,
          y,
          vx: v * Math.cos(a),
          vy: v * Math.sin(a),
          life: between(0.5, 1.1),
          side: pen.cell * between(0.4, 0.9),
          ...more,
        });
      }
    },
    // Squares fly out from one point, settle into a drawing, then fall.
    form(
      art: Art,
      x: number,
      y: number,
      pitch: number,
      hold = 1,
      loud = false,
    ) {
      const mx = (art[0]!.length - 1) / 2,
        my = (art.length - 1) / 2;
      art.forEach((row, j) =>
        [...row].forEach((ink, i) => {
          if (ink === ".") return;
          const to = { x: x + (i - mx) * pitch, y: y + (j - my) * pitch };
          add({
            x,
            y,
            from: { x, y },
            to,
            gather: between(0.4, 0.62),
            hold: hold + between(0, 0.35),
            side: (pitch * Number(ink)) / 10,
            vx: (to.x - x) * 0.9 + between(-26, 26),
            vy: (to.y - y) * 0.5 + between(-70, 10),
            gravity: 430,
            drag: 0.6,
            life: between(0.7, 1.15),
            loud,
          });
        }),
      );
    },
    frame(dt: number) {
      for (const spark of list) {
        spark.age += dt;
        const { age, from, to, gather, hold } = spark;
        let size = 1;
        if (from && to && age < gather + hold) {
          const t = 1 - (1 - clamp(age / gather)) ** 3;
          const swirl = Math.sin(Math.PI * t) * 0.35;
          spark.x = from.x + (to.x - from.x) * t - (to.y - from.y) * swirl;
          spark.y = from.y + (to.y - from.y) * t + (to.x - from.x) * swirl;
        } else {
          const slow = Math.exp(-dt * spark.drag);
          spark.vx *= slow;
          spark.vy = spark.vy * slow + spark.gravity * dt;
          spark.x += spark.vx * dt;
          spark.y += spark.vy * dt;
          size = 1 - ((age - gather - hold) / spark.life) ** 2;
        }
        if (!pen.home) {
          spark.y -= pen.scrolled;
          if (from && to) {
            from.y -= pen.scrolled;
            to.y -= pen.scrolled;
          }
        }
        if (size > 0)
          pen.square(spark.x, spark.y, spark.side * size, spark.loud);
      }
      list = list.filter((s) => s.age < s.gather + s.hold + s.life);
    },
  };
}

// Repeat every square of a small drawing to make a larger one.
export const enlarge = (art: Art, n: number): Art =>
  art.flatMap((row) => {
    const wide = [...row].map((c) => c.repeat(n)).join("");
    return Array<string>(n).fill(wide);
  });
