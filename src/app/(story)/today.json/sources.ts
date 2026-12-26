import "server-only";
import { unstable_cache } from "next/cache";
import { dayInKnoxville } from "../knoxville";
import type { Game, Launch, Score, Weather } from "../live";

const minutes = 60;
const hours = 60 * minutes;

// Throwing while a value is being remade keeps the last good one in place.
async function read<T>(url: string): Promise<T> {
  const response = await fetch(url, {
    headers: { Accept: "application/json", "User-Agent": "today-json/1.0" },
    cache: "no-store",
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) throw new Error(new URL(url).host + " " + response.status);
  return (await response.json()) as T;
}

type Observation = {
  properties: {
    timestamp: string;
    textDescription?: string;
    temperature?: { value: number | null };
    windSpeed?: { value: number | null };
    visibility?: { value: number | null };
    presentWeather?: { intensity: string | null; weather: string | null }[];
    cloudLayers?: { amount: string }[];
  };
};
const strength: Record<string, number> = { light: 0.35, heavy: 1 };
const cover: Record<string, number> = {
  FEW: 0.2,
  SCT: 0.45,
  BKN: 0.75,
  OVC: 1,
  VV: 1,
};

// The latest report from McGhee Tyson Airport, by the National Weather Service.
export const getWeather = unstable_cache(
  async (): Promise<Weather> => {
    const { properties: now } = await read<Observation>(
      "https://api.weather.gov/stations/KTYS/observations/latest",
    );
    const falling = (kind: RegExp) =>
      Math.max(
        0,
        ...(now.presentWeather ?? [])
          .filter(({ weather }) => weather && kind.test(weather))
          .map(({ intensity }) => strength[intensity ?? ""] ?? 0.65),
      );
    const celsius = now.temperature?.value;
    const seen = now.visibility?.value ?? 16000;
    const foggy = falling(/fog|haze|smoke/);
    return {
      at: now.timestamp,
      words: now.textDescription ?? "",
      fahrenheit:
        typeof celsius === "number" ? Math.round(celsius * 1.8 + 32) : null,
      clouds: Math.max(
        0,
        ...(now.cloudLayers ?? []).map(({ amount }) => cover[amount] ?? 0),
      ),
      rain: falling(/rain|drizzle|thunder|hail/),
      snow: falling(/snow|ice|sleet/),
      fog: foggy && seen < 8000 ? Math.min(1, 1.15 - seen / 8000) : 0,
      thunder: falling(/thunder/) > 0,
      wind: Math.round((now.windSpeed?.value ?? 0) * 0.621),
    };
  },
  ["knoxville-weather"],
  { revalidate: 10 * minutes },
);

type Upcoming = {
  results: {
    name: string;
    net: string;
    net_precision: { abbrev: string } | null;
    status: { abbrev: string };
  }[];
};
// Launch Library 2 allows 15 requests an hour. Like Overture, only count down
// to a time that somebody has announced.
export const getLaunches = unstable_cache(
  async (): Promise<Launch[]> => {
    const { results } = await read<Upcoming>(
      "https://ll.thespacedevs.com/2.3.0/launches/upcoming/?limit=12&mode=list&format=json",
    );
    return results
      .filter(
        ({ status, net_precision }) =>
          ["Go", "In Flight", "Success", "Deployed"].includes(status.abbrev) &&
          ["SEC", "MIN"].includes(net_precision?.abbrev ?? ""),
      )
      .slice(0, 4)
      .map(({ name, net }) => {
        const [rocket = name, mission = ""] = name.split(" | ");
        return { rocket: rocket.replace(/ Block \d+$/, ""), mission, at: net };
      });
  },
  ["upcoming-launches"],
  { revalidate: 10 * minutes },
);

type Schedule = {
  events?: {
    id: string;
    date: string;
    competitions: {
      neutralSite?: boolean;
      competitors: {
        homeAway: string;
        team: { id: string; location: string; abbreviation: string };
      }[];
    }[];
  }[];
};
const football =
  "https://site.api.espn.com/apis/site/v2/sports/football/college-football/";
const tennessee = "2633";
// Home games at Neyland, including any in the playoffs. A game without a
// kickoff time yet is still on the right day.
export const getGames = unstable_cache(
  async (): Promise<Game[]> => {
    const today = new Date();
    const season = today.getFullYear() - (today.getMonth() < 2 ? 1 : 0);
    const schedules = await Promise.all(
      [2, 3].map((part) =>
        read<Schedule>(
          `${football}teams/${tennessee}/schedule?season=${season}&seasontype=${part}`,
        ),
      ),
    );
    return schedules
      .flatMap(({ events = [] }) => events)
      .flatMap(({ id, date, competitions: [match] }) => {
        const home = match?.competitors.find((t) => t.homeAway === "home");
        const away = match?.competitors.find((t) => t.homeAway === "away");
        if (home?.team.id !== tennessee || !away || match?.neutralSite)
          return [];
        return [
          {
            id,
            day: dayInKnoxville(Date.parse(date)),
            opponent: away.team.location,
            short: away.team.abbreviation,
          },
        ];
      });
  },
  ["neyland-games"],
  { revalidate: 6 * hours },
);

export type Match = {
  date: string;
  competitions: {
    timeValid?: boolean;
    status: {
      period: number;
      displayClock: string;
      type: { name: string; state: string; completed: boolean };
    };
    situation?: { possession?: string };
    competitors: { id: string; score?: string }[];
  }[];
};
// What a scoreboard would say. ESPN keeps called-off games under “post”, so
// only a completed one is over.
export function readScore(
  { date, competitions: [match] }: Match,
  home = tennessee,
): Score {
  if (!match) throw new Error("No game");
  const { status, situation, competitors, timeValid } = match;
  const { name, state, completed } = status.type;
  const us = competitors.find(({ id }) => id === home),
    them = competitors.find(({ id }) => id !== home);
  const ball = situation?.possession;
  const live = state === "in" || /DELAY|SUSPENDED/.test(name);
  return {
    state: completed
      ? "over"
      : live
        ? "playing"
        : state === "pre"
          ? "before"
          : "off",
    kickoff: timeValid === false ? null : date,
    us: Number(us?.score ?? 0),
    them: Number(them?.score ?? 0),
    period: status.period,
    clock: status.displayClock,
    pause: /HALFTIME/.test(name)
      ? "half"
      : /DELAY|SUSPENDED/.test(name)
        ? "delay"
        : null,
    ball: !live || !ball ? null : ball === home ? "us" : "them",
  };
}
export const getScore = async (id: string) =>
  readScore(await read<Match>(`${football}scoreboard/${id}`));
