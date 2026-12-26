import { live } from "../live";
import { between, clamp, createSparks, smooth, type MakeShow } from "./pen";
import { football, goalposts } from "./sprites";

type Wave = { x: number; way: 1 | -1; height: number };
type Pass = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  spin: number;
  catches: number;
};
const section = 7; // seats across

// A row of fans along the bottom of the page, in checkered sections like
// Neyland on a big Saturday. Swipe across them to start the wave.
export const gameday: MakeShow = (pen) => {
  const sparks = createSparks(pen);
  const seats: { lift: number; v: number; phase: number }[] = [];
  let clock = 0,
    wild = 0,
    idle = 6,
    rest = 0,
    carried = -1,
    splashed = false;
  let waves: Wave[] = [],
    passes: Pass[] = [];
  // Someone who arrives after the game gets to see the goalposts leave too.
  let points: number | undefined,
    won: boolean | undefined,
    late = Infinity;

  const pitch = () => pen.cell * 1.12;
  // The crowd keeps to its seats, so it can sit closer to the words than snow.
  // On the homepage it fits in the margin under the controls.
  const fan = (x: number, y: number, side: number) =>
    pen.square(x, y, side * (pen.home ? 1 : clamp(pen.quiet(x, y) * 4)), true);
  const jump = (x: number, reach: number, force: number) => {
    const middle = x / pitch();
    for (let i = -reach; i <= reach; i++) {
      const seat = seats[Math.floor(middle + i)];
      if (seat) seat.v += force * (1 - Math.abs(i) / (reach + 1));
    }
  };
  function parade() {
    if (carried >= 0) return;
    carried = 0;
    splashed = false;
  }
  function watch() {
    const { score } = live();
    if (!score) return;
    if (points !== undefined && score.us > points) {
      wild = score.us - points > 5 ? 5 : 2.6;
      for (let i = 0; i < 70; i++)
        sparks.add({
          x: between(0, pen.width),
          y: pen.ground - 4 * pen.cell,
          vx: between(-50, 50),
          vy: -between(120, 420),
          gravity: 420,
          life: between(0.7, 1.4),
          side: pen.cell * between(0.4, 0.9),
        });
    }
    points = score.us;
    const winning = score.state === "over" && score.us > score.them;
    if (winning && won === undefined) late = clock + 9;
    if (winning && won === false) {
      wild = 6;
      late = clock + 2.5;
    }
    won = winning;
  }
  function crowd(dt: number) {
    const { pointer, cell, ground } = pen;
    const step = pitch();
    const count = Math.ceil(pen.width / step) + 1;
    while (seats.length < count)
      seats.push({ lift: 0, v: 0, phase: between(0, 7) });
    seats.length = count;
    if (ground > pen.height + 14 * cell) return;

    const near =
      pointer.active && pointer.y > ground - 150 && pointer.y < ground + 20;
    rest -= dt;
    if (near && Math.abs(pointer.vx) > 750 && rest < 0) {
      rest = 0.9;
      waves.push({ x: pointer.x, way: pointer.vx > 0 ? 1 : -1, height: 1 });
    }
    idle -= dt;
    if (idle < 0) {
      idle = between(15, 26);
      waves.push({ x: -80, way: 1, height: 0.85 });
    }
    const speed = clamp(pen.width / 2.9, 230, 620);
    for (const wave of waves) wave.x += wave.way * speed * dt;
    waves = waves.filter(({ x }) => x > -160 && x < pen.width + 160);

    const rows = clamp(Math.round((pen.height * 0.021) / cell), 2, 4);
    seats.forEach((seat, i) => {
      const x = (i + 0.5) * step;
      let up = 0;
      for (const wave of waves)
        up = Math.max(up, wave.height * smooth(1 - Math.abs(x - wave.x) / 74));
      if (near) up = Math.max(up, smooth(1 - Math.abs(x - pointer.x) / 62));
      if (carried >= 0)
        up = Math.max(up, smooth(1.2 - Math.abs(x - carrying()) / 90));
      if (wild > 0 && Math.random() < dt * 5) seat.v += between(4, 11);
      seat.v += ((up - seat.lift) * 190 - seat.v * 17) * dt;
      seat.lift = clamp(seat.lift + seat.v * dt, -0.25, 2.2);

      const block = Math.floor(i / section);
      const sway = 0.16 * Math.sin(clock * 1.7 + seat.phase);
      for (let j = 0; j < rows; j++) {
        // Sections alternate all the way across, and the back rows trade.
        const dark = (block + (j >= rows / 2 ? 1 : 0)) % 2 === 0;
        const y = j + 0.5 + sway * (j + 1) * 0.3 + seat.lift * (0.7 + j * 0.5);
        const shift = j % 2 ? step / 2 : 0;
        const side = cell * (dark ? 0.9 : 0.42);
        fan(x + shift, ground - y * step, side);
        // Arms go up at the top of a wave.
        if (j === rows - 1 && seat.lift > 0.5)
          fan(
            x + shift,
            ground - (y + 1.1) * step,
            cell * 0.62 * clamp((seat.lift - 0.5) * 3),
          );
      }
    });
    wild -= dt;
  }
  const top = () => pen.ground - 4.2 * pitch();
  function passing(dt: number) {
    for (const ball of passes) {
      ball.vy += 760 * dt;
      ball.x += ball.vx * dt;
      ball.y += ball.vy * dt - (pen.home ? 0 : pen.scrolled);
      ball.spin += ball.vx * 0.03 * dt + 6 * dt;
      if (ball.x < 12 || ball.x > pen.width - 12) {
        ball.x = clamp(ball.x, 12, pen.width - 12);
        ball.vx *= -0.7;
      }
      if (ball.y > top() && ball.vy > 0) {
        // They bat it back up a few times before somebody keeps it.
        ball.catches++;
        jump(ball.x, 6, 13);
        ball.y = top();
        ball.vy = -[430, 300, 210][ball.catches - 1]!;
        ball.vx = between(-130, 130);
        if (ball.catches === 4)
          sparks.burst(ball.x, ball.y, 12, 110, { gravity: 300 });
      }
      if (ball.catches < 4)
        pen.draw(football, ball.x, ball.y, pen.small, { angle: ball.spin });
    }
    passes = passes.filter(
      ({ catches, y }) => catches < 4 && y < pen.ground + 90,
    );
  }
  const trip = 6.2;
  const carrying = () => -70 + (pen.width + 60) * (carried / trip);
  function carry(dt: number) {
    if (carried < 0) return;
    carried += dt;
    const p = pen.small * 1.7;
    const x = carrying();
    const sink = clamp((carried - trip) / 0.5);
    const bob = Math.abs(Math.sin(carried * 7)) * 5;
    pen.draw(
      goalposts,
      x,
      Math.min(pen.floor, pen.ground) - 11.5 * p - bob + sink * 26 * p,
      p,
      { angle: 1.2 + 0.09 * Math.sin(carried * 5) + sink * 0.6, loud: true },
    );
    // The river is just past the edge of the page.
    if (carried > trip + 0.2 && !splashed) {
      splashed = true;
      for (let i = 0; i < 60; i++)
        sparks.add({
          x: pen.width - between(0, 40),
          y: pen.floor,
          vx: between(-330, 20),
          vy: -between(160, 560),
          gravity: 760,
          life: between(0.7, 1.3),
          side: pen.cell * between(0.4, 1),
          loud: true,
        });
    }
    if (carried > trip + 0.6) carried = -1;
  }
  return {
    frame(dt) {
      clock += dt;
      watch();
      if (clock > late) {
        late = Infinity;
        parade();
      }
      crowd(dt);
      passing(dt);
      carry(dt);
      sparks.frame(dt);
    },
    tap(x, y) {
      if (passes.length > 5) return;
      passes.push({
        x,
        y: Math.min(y, top() - 10),
        vx: between(-90, 90),
        vy: -250,
        spin: 0.3,
        catches: 0,
      });
    },
    surprise: parade,
  };
};
