import { todayInKnoxville } from "../knoxville";
import { live, pretend, type Game, type Score, type Weather } from "../live";

// Made-up news for the debug panel and the console. A reload clears it.
const sky = (words: string, changes: Partial<Weather> = {}): Weather => ({
  at: "",
  words,
  fahrenheit: null,
  clouds: 0,
  rain: 0,
  snow: 0,
  fog: 0,
  thunder: false,
  wind: 5,
  ...changes,
});
export const skies = {
  clear: sky("Clear"),
  rain: sky("Rain", { clouds: 0.9, rain: 0.6, wind: 9 }),
  storm: sky("Thunderstorm", {
    clouds: 1,
    rain: 1,
    thunder: true,
    wind: 18,
  }),
  snow: sky("Snow", { clouds: 0.8, snow: 0.8 }),
  fog: sky("Fog", { clouds: 0.5, fog: 1, wind: 2 }),
};
export type Sky = keyof typeof skies;
export const isSky = (name: string): name is Sky => Object.hasOwn(skies, name);
export const pretendSky = (name?: Sky) =>
  pretend({ weather: name && skies[name] });

let practice: Game[] | undefined;
export const practicing = () => !!practice && live().games === practice;
const third: Score = {
  state: "playing",
  kickoff: null,
  us: 17,
  them: 14,
  period: 3,
  clock: "8:42",
  pause: null,
  ball: "us",
};
export const moments = {
  before: { state: "before", us: 0, them: 0, period: 0, clock: "0:00" },
  playing: third,
  over: { state: "over", us: 34, them: 14, period: 4, clock: "0:00" },
} satisfies Record<string, Partial<Score>>;
export type Moment = keyof typeof moments;
export function pretendGame(on: boolean, moment: Moment = "playing") {
  if (!on) {
    practice = undefined;
    pretend({ games: undefined, score: undefined });
    return;
  }
  practice ??= [
    {
      id: "practice",
      day: todayInKnoxville(),
      opponent: "the scout team",
      short: "PREP",
    },
  ];
  const kickoff = new Date(Date.now() + 90 * 60000).toISOString();
  pretend({
    games: practice,
    score: { ...third, kickoff, ball: null, ...moments[moment] },
  });
}
export function pretendTouchdown() {
  if (!practicing()) pretendGame(true);
  const now = live().score!;
  const { us, them } = now;
  // Before or after the game, start it up again.
  const next = now.state === "playing" ? now : { ...third, them };
  pretend({ score: { ...next, us: us + 7 } });
}

let over = 0;
export function pretendLaunch(seconds: number) {
  const at = new Date(Date.now() + seconds * 1000).toISOString();
  pretend({ launches: [{ rocket: "Falcon 9", mission: "Practice", at }] });
  // Then go back to waiting for a real one.
  clearTimeout(over);
  over = window.setTimeout(
    () => pretend({ launches: undefined }),
    (seconds + 20) * 1000,
  );
}
