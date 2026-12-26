import {
  live,
  pretend,
  todayInKnoxville,
  type Game,
  type Weather,
} from "../live";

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
export function pretendGame(on: boolean) {
  practice = on
    ? [{ day: todayInKnoxville(), opponent: "Practice" }]
    : undefined;
  pretend({ games: practice });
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
