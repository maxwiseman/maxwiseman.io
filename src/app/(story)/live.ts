import { useSyncExternalStore } from "react";
import { todayInKnoxville } from "./knoxville";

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
export type Game = {
  id: string;
  day: string;
  opponent: string;
  // What a scoreboard calls them.
  short: string;
};
export type Score = {
  // “Off” is a game that was postponed or canceled.
  state: "before" | "playing" | "over" | "off";
  kickoff: string | null;
  us: number;
  them: number;
  // Overtime starts at five.
  period: number;
  clock: string;
  pause: "half" | "delay" | null;
  ball: "us" | "them" | null;
};
export type Live = {
  made: string;
  weather: Weather | null;
  launches: Launch[];
  games: Game[];
};

type Now = Live & { score: Score | null };
const nothing: Now = {
  made: "",
  weather: null,
  launches: [],
  games: [],
  score: null,
};
let real = nothing;
// The debug panel and the console can make something up.
let pretended: Partial<Now> = {};
let now = nothing;
const listeners = new Set<() => void>();
function settle() {
  now = { ...real, ...pretended };
  listeners.forEach((notify) => notify());
}
export const live = () => now;
export function pretend(next: Partial<Now>) {
  pretended = { ...pretended, ...next };
  for (const key of Object.keys(next) as (keyof Now)[])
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
    const { score } = real;
    real = { ...((await response.json()) as Live), score };
    settle();
    if (!scoreTimer) void askScore();
    // A quiet site can serve an old copy while it makes a new one.
    if (again && Date.now() - Date.parse(real.made) > 12 * minute)
      timer = window.setTimeout(() => void ask(false), 6000);
  } catch {
    /* Offline. Ask again later. */
  }
}

const isToday = ({ day }: Game) => day === todayInKnoxville();
let scoreTimer = 0,
  heard = 0;
// Follow a home game. Ask often while they play, and seldom before kickoff.
function patience() {
  const { score } = real;
  if (!score) return minute;
  if (score.state === "playing") return score.pause ? minute : 20000;
  if (!score.kickoff) return 10 * minute;
  const left = Date.parse(score.kickoff) - Date.now();
  return Math.min(10 * minute, Math.max(minute / 2, left / 2));
}
async function askScore() {
  clearTimeout(scoreTimer);
  scoreTimer = 0;
  if (document.hidden || !listeners.size) return;
  if (!real.games.some(isToday)) {
    if (real.score) real = { ...real, score: null };
    return;
  }
  try {
    const response = await fetch("/score.json");
    if (!response.ok) throw new Error(String(response.status));
    real = { ...real, score: (await response.json()) as Score | null };
    heard = Date.now();
    settle();
  } catch {
    // An old score is worse than none.
    if (real.score?.state === "playing" && Date.now() - heard > 4 * minute) {
      real = { ...real, score: null };
      settle();
    }
  }
  const { score } = real;
  if (listeners.size && score?.state !== "over" && score?.state !== "off")
    scoreTimer = window.setTimeout(askScore, patience());
}
function returned() {
  if (document.hidden) return;
  if (Date.now() - asked > 10 * minute) void ask();
  if (real.games.some(isToday)) void askScore();
}
export function watchLive(listener: () => void) {
  if (!listeners.size) {
    void ask();
    document.addEventListener("visibilitychange", returned);
  }
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (!listeners.size) {
      clearTimeout(timer);
      clearTimeout(scoreTimer);
      scoreTimer = 0;
      document.removeEventListener("visibilitychange", returned);
    }
  };
}
export const useLive = () =>
  useSyncExternalStore(watchLive, live, () => nothing);

export const gameToday = () =>
  now.score?.state === "off" ? undefined : now.games.find(isToday);

// A launch is on the clock for its last day, and for a minute after it goes.
export function nextLaunch(at = Date.now()) {
  return now.launches.find((launch) => {
    const left = Date.parse(launch.at) - at;
    return left > -minute && left < 24 * 60 * minute;
  });
}
