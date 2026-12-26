import { useSyncExternalStore } from "react";

// What’s going on outside, as told by /today.json. Everything here is optional.
// The site looks the same as ever when a service is down.
export type Weather = {
  at: string;
  words: string;
  fahrenheit: number | null;
  // Each of these runs from 0 to 1.
  clouds: number;
  rain: number;
  snow: number;
  fog: number;
  thunder: boolean;
  // Miles per hour.
  wind: number;
};
export type Launch = { rocket: string; mission: string; at: string };
export type Game = { day: string; opponent: string };
export type Live = {
  made: string;
  weather: Weather | null;
  launches: Launch[];
  games: Game[];
};

const nothing: Live = { made: "", weather: null, launches: [], games: [] };
let real = nothing;
// The debug panel and the console can make something up.
let pretended: Partial<Live> = {};
let now = nothing;
const listeners = new Set<() => void>();
function settle() {
  now = { ...real, ...pretended };
  listeners.forEach((notify) => notify());
}
export const live = () => now;
export function pretend(next: Partial<Live>) {
  pretended = { ...pretended, ...next };
  for (const key of Object.keys(next) as (keyof Live)[])
    if (next[key] === undefined) delete pretended[key];
  settle();
}

const minute = 60000;
let timer = 0,
  asked = -Infinity;
async function ask(again = true) {
  clearTimeout(timer);
  timer = window.setTimeout(ask, 10 * minute);
  if (document.hidden) return;
  asked = Date.now();
  try {
    const response = await fetch("/today.json");
    if (!response.ok) return;
    real = (await response.json()) as Live;
    settle();
    // A quiet site can serve an old copy while it makes a new one.
    if (again && Date.now() - Date.parse(real.made) > 12 * minute)
      timer = window.setTimeout(() => void ask(false), 6000);
  } catch {
    /* Offline. Ask again later. */
  }
}
function returned() {
  if (!document.hidden && Date.now() - asked > 10 * minute) void ask();
}
function subscribe(listener: () => void) {
  if (!listeners.size) {
    void ask();
    document.addEventListener("visibilitychange", returned);
  }
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (!listeners.size) {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", returned);
    }
  };
}
export const useLive = () =>
  useSyncExternalStore(subscribe, live, () => nothing);

// Tennessee plays on Knoxville’s calendar, wherever the reader is.
const knoxvilleDay = new Intl.DateTimeFormat("en-CA", {
  timeZone: "America/New_York",
  dateStyle: "short",
});
export const todayInKnoxville = () => knoxvilleDay.format(new Date());
export const gameToday = () => {
  const today = todayInKnoxville();
  return now.games.find(({ day }) => day === today);
};

// A launch is on the clock for its last day, and for a minute after it goes.
export function nextLaunch(at = Date.now()) {
  return now.launches.find((launch) => {
    const left = Date.parse(launch.at) - at;
    return left > -minute && left < 24 * 60 * minute;
  });
}
