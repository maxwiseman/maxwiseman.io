import {
  between,
  block,
  ease,
  flecks,
  mix,
  place,
  puppet,
  reach,
  spring,
  tube,
  turned,
  within,
  type V3,
} from "../../lattice/kit";
import { gameToday, live, type Score } from "../../live";
import { dots, wide } from "./dots";

const board = { top: -262, bottom: 246, half: 470 };
const post = 262, // how far out the uprights stand
  tip = -488,
  ground = 414,
  tee: V3 = [0, ground - 92, 236];
// On a large screen, a dot in the lettering is exactly two squares wide.
const dot = 22.9;
// The kick crosses the uprights partway through its flight.
const crossing = 0.62,
  gone = 1.3;
const columns = 39;

const two = (n: number) => String(Math.floor(n)).padStart(2, "0");
function countdown(kickoff: string | null) {
  const left = kickoff ? (Date.parse(kickoff) - Date.now()) / 1000 : 0;
  if (left <= 0) return "GAME DAY";
  const clock = `${two((left / 60) % 60)}:${two(left % 60)}`;
  return left < 3600 ? clock : `${Math.floor(left / 3600)}:${clock}`;
}
function standing({ state, period, clock, pause, kickoff }: Score) {
  if (state === "before") return countdown(kickoff);
  if (state === "over") return period > 4 ? "FINAL OT" : "FINAL";
  if (pause) return pause === "half" ? "HALFTIME" : "DELAY";
  return period > 4 ? "OVERTIME" : `Q${period} ${clock}`;
}
const cheers: Record<number, string> = {
  1: "EXTRA PT",
  2: "TWO POINTS",
  3: "FIELD GOAL",
  6: "TOUCHDOWN",
  7: "TOUCHDOWN",
  8: "TOUCHDOWN",
};

// Neyland Stadium’s scoreboard with the real score on it. Click to kick a field
// goal at that spot. After a win, there’s nothing left to kick through.
export function scoreboard() {
  const doll = puppet();
  const flat = { light: 0, rim: 0 };
  const frame = doll.part(
    (m) => {
      const { top, bottom, half } = board;
      const middle = (top + bottom) / 2;
      block(m, [0, middle, -36], [half * 2, bottom - top, 70], 0.24, {
        x: 0.86,
        y: 0.7,
      });
      for (const y of [top + 9, bottom - 9])
        block(m, [0, y, 3], [half * 2, 18, 8], 0.94);
      for (const x of [-half + 9, half - 9])
        block(m, [x, middle, 3], [18, bottom - top, 8], 0.94);
      block(
        m,
        [0, (top + bottom - 142) / 2, 3],
        [11, bottom - top - 160, 8],
        0.6,
      );
      // The clock has a row to itself.
      block(m, [0, bottom - 153, 3], [half * 2, 11, 8], 0.8);
      for (const x of [-270, 270])
        block(
          m,
          [x, (bottom + ground) / 2, -36],
          [46, ground - bottom, 40],
          0.8,
        );
    },
    { light: 0.1, rim: 0 },
  );
  doll.part((m) => {
    // An end zone, painted the way it should be.
    const [across, deep, side] = [8, 4, 120];
    for (let i = 0; i < across; i++)
      for (let j = 0; j < deep; j++) {
        const ink = (i + j) % 2 ? 0.94 : 0.12;
        const x = (i - across / 2 + 0.5) * side,
          z = 330 - (j + 0.5) * side;
        block(m, [x, ground + 12, z], [side, 24, side], ink);
      }
  }, flat);

  const uprights = [-1, 1].map((way) => ({
    way,
    pole: doll.part(
      (m) =>
        tube(
          m,
          [
            [0, 0, 0, 15],
            [0, (tip - board.top) / 2, 0, 15],
            [0, tip - board.top, 0, 15],
          ],
          0.9,
          10,
          2,
        ),
      { light: 0.3, rim: 0 },
    ),
    ribbon: doll.part((m) => {
      for (const side of [-1, 1])
        m.grid(8, 1, (u, v) => [u * 92, (v - 0.5) * 30, side, 0.86]);
    }, flat),
    sway: spring(260, 5),
  }));

  const ball = doll.part(
    (m) => {
      turned(
        m,
        Array.from({ length: 17 }, (_, i): [number, number, number] => {
          const t = i / 8 - 1;
          const stripe = Math.abs(Math.abs(t) - 0.62) < 0.07;
          return [t * 70, 43 * (1 - t * t) ** 0.72, stripe ? 0.12 : 0.8];
        }),
        [0, 0, 0],
        20,
      );
      block(m, [0, 0, 43], [7, 50, 6], 0);
      for (let i = -2; i <= 2; i++) block(m, [0, i * 11, 44], [22, 5, 6], 0);
    },
    { light: 0.5, rim: 0.25 },
  );
  doll.part(
    (m) =>
      turned(
        m,
        [
          [ground - 26, 22, 0.9],
          [ground - 20, 16, 0.9],
          [ground, 34, 0.9],
          [ground, 0, 0.9],
        ],
        tee,
        14,
      ),
    { light: 0.2, rim: 0 },
  );

  const teams = [-1, 1].map((way) => ({
    x: way * 230,
    name: dots(doll, 19, dot),
    score: dots(doll, 7, dot * 1.5),
    ball: doll.part((m) => block(m, [0, 0, 0], [26, 26, 6], 0.98), flat),
    flip: spring(190, 13, 1),
    points: undefined as number | undefined,
  }));
  const strip = dots(doll, columns, dot);
  const scraps = flecks(
    Array.from({ length: 34 }, (_, i) =>
      doll.part(
        (m) => block(m, [0, 0, 0], [26, 26, 26], i % 2 ? 0.94 : 0.3),
        flat,
      ),
    ),
  );

  const hop = spring(260, 9),
    tilt = spring(120, 6),
    aim = spring(90, 11),
    drop = spring(240, 12);
  let on = false, // the board is dark until the model starts to move
    note = { text: "", from: 0, until: 0 },
    next = "",
    clock = 0,
    kicked = 99,
    target = 0,
    hit = false,
    judged = true,
    tries = 0,
    good = 0,
    posts: boolean | undefined,
    fall = 0;
  const loose = { x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, turn: 0 };

  function announce(text: string, after = "") {
    const long = wide(text) > columns;
    note = {
      text,
      from: clock,
      until: clock + (long ? (wide(text) + columns) / 21 : 1.7),
    };
    next = after;
  }
  function burst(n: number) {
    for (let i = 0; i < n; i++) {
      // Aim for somewhere above the board, so none of it leaves the canvas.
      const x = between(-430, 430);
      scraps.emit(
        [x, board.top - 10, between(-30, 40)],
        [(between(-430, 430) - x) * 0.3, between(-560, -240), between(20, 220)],
        between(1.1, 1.9),
        between(0.6, 1.2),
        9,
      );
    }
  }
  function cheer(points: number) {
    announce(cheers[points] ?? "VOLS SCORE");
    hop.v -= points > 5 ? 560 : 300;
    for (const { sway } of uprights) sway.v += between(-2.4, 2.4);
    burst(points > 5 ? 34 : 14);
  }

  return doll.toy(
    ({ dt, time, x, active }) => {
      clock += dt;
      kicked += dt;
      on ||= dt > 0;
      const { score, weather } = live();
      const game = gameToday();
      const known = on && !!score && score.state !== "off";

      const won = known && score.state === "over" && score.us > score.them;
      const root = place([0, hop.to(0, dt), 0], { roll: tilt.to(0, dt) }, [
        0,
        ground,
        0,
      ]);
      frame.at = root;

      teams.forEach((team, i) => {
        const points = known ? (i ? score.them : score.us) : undefined;
        if (points !== team.points) {
          const more = (points ?? 0) - (team.points ?? points ?? 0);
          if (!i && more > 0) cheer(more);
          team.flip.x = 0;
          team.flip.v = 0;
          team.points = points;
        }
        let name = i ? (game?.short ?? "GUEST") : "TENN";
        while (wide(name) > 19) name = name.slice(0, -1);
        team.name.say(name);
        team.name.at = within(root, place([team.x, board.top + 89, 5]));
        team.score.say(points === undefined ? "" : String(points));
        team.score.at = within(
          root,
          place([team.x, board.top + 250, 5], {
            size: [1, Math.max(0.02, team.flip.to(1, dt)), 1],
          }),
        );
        team.ball.shown = known && score.ball === (i ? "them" : "us");
        team.ball.at = within(
          root,
          place([team.x + (i ? 172 : -172), board.top + 250, 5]),
        );
      });

      if (known) {
        // Take the posts down live, or find them already gone.
        if (posts && won) {
          if (note.from === clock) next = "VOLS WIN";
          else announce("VOLS WIN");
          burst(34);
          hop.v = -560;
        }
        if (posts === undefined && won) fall = 9;
        posts = !won;
      }
      fall = won ? fall + dt : 0;

      if (note.text && clock > note.until) {
        note.text = "";
        if (next) announce(next);
      }
      // Before kickoff, take turns with the clock.
      const slogan = "IT'S FOOTBALL TIME IN TENNESSEE";
      if (on && !note.text && (!known || score.state === "before"))
        if (Math.floor(clock / 9) > Math.floor((clock - dt) / 9))
          announce(slogan);
      const long = wide(note.text) > columns;
      if (note.text)
        strip.say(
          note.text,
          long ? columns - (clock - note.from) * 21 : undefined,
        );
      else strip.say(known ? standing(score) : "GAME DAY");
      strip.at = within(root, place([0, board.bottom - 84, 5]));

      const breeze = 0.5 + Math.min(1.4, (weather?.wind ?? 5) / 14);
      for (const { way, pole, ribbon, sway } of uprights) {
        const down = ease((fall - 0.15 * (1 - way)) / 0.9);
        pole.shown = ribbon.shown = fall < 2.2;
        pole.at = within(
          root,
          place([way * post, board.top + 260 * down * down, -36], {
            roll: sway.to(0, dt) * 0.09 + way * down * 1.9,
            size: 1 - ease((fall - 0.7) / 0.6),
          }),
        );
        ribbon.at = within(pole.at, place([0, tip - board.top + 18, 0]));
        ribbon.warp = (at) => {
          const u = at[0]! / 92;
          at[1]! +=
            u *
            (15 * Math.sin(time * 6 * breeze - u * 5 + way) +
              26 * (1.4 - breeze));
          at[2]! += u * 34 * Math.sin(time * 5 * breeze - u * 4);
        };
      }

      // The ball leans toward the spot it would be kicked at.
      const ready = kicked > 2.1;
      aim.to(active && ready ? reach(x / 400) : 0, dt);
      const t = kicked / 1.05;
      const through = t / crossing;
      ball.shown = ready || t < gone || (hit && kicked < 1.9);
      if (t < crossing || (!hit && t < gone)) {
        ball.at = place(
          [
            target * (Math.min(1, through) + 0.1 * Math.max(0, through - 1)),
            tee[1] - 1889 * t + 1312 * t * t,
            mix(tee[2], -36, through),
          ],
          { pitch: -t * 15, roll: 0.3, size: 1 - 0.32 * Math.min(1, through) },
        );
        Object.assign(loose, { x: target, y: -367, z: -36, turn: 0 });
      } else if (hit && !ready) {
        loose.vy += 1900 * dt;
        loose.x += loose.vx * dt;
        loose.y += loose.vy * dt;
        loose.z += loose.vz * dt;
        loose.turn += dt * 9;
        if (loose.y > ground - 43) {
          loose.y = ground - 43;
          loose.vy *= -0.5;
        }
        ball.at = place([loose.x, loose.y, loose.z], {
          pitch: loose.turn,
          roll: 0.9,
          size:
            (0.68 + 0.2 * reach(loose.z / 200)) *
            (1 - ease((kicked - 1.6) / 0.3)),
        });
      } else {
        const lift = kicked < 9 ? drop.to(0, ready ? dt : 0) : 0;
        ball.at = place(
          [tee[0], tee[1] + Math.min(0, lift), tee[2]],
          { roll: aim.x * 0.34, pitch: 0.14 },
          [0, 70, 0],
        );
      }
      if (!judged && t > crossing) judge(won);
      scraps.frame(dt, { gravity: 1150, drag: 0.4 });

      function judge(open: boolean) {
        judged = true;
        const side = Math.sign(target);
        const upright = uprights[side < 0 ? 0 : 1]!;
        hit = !open && Math.abs(Math.abs(target) - post) < 27;
        if (open) return announce("THE GOALPOSTS ARE IN THE RIVER");
        tries++;
        const tally = () => `${good} FOR ${tries}`;
        if (hit) {
          upright.sway.v = side * 9;
          tilt.v = side * 0.12;
          Object.assign(loose, {
            vx: side * between(40, 130) * (Math.random() < 0.5 ? -1 : 1),
            vy: -160,
            vz: 420,
          });
          announce("DOINK", tally());
        } else if (Math.abs(target) < post) {
          good++;
          hop.v -= 190;
          announce("IT'S GOOD", tally());
        } else announce(side < 0 ? "WIDE LEFT" : "WIDE RIGHT", tally());
      }
    },
    (x) => {
      if (kicked < 2.3) return;
      kicked = 0;
      judged = hit = false;
      // Nobody’s perfect.
      target = reach(x + between(-34, 34), 390);
      drop.x = -330;
      drop.v = 0;
    },
  );
}
