import type { Live } from "../live";
import { getGames, getLaunches, getWeather } from "./sources";

// One small answer for every visitor, remade every five minutes at most.
// Nobody’s browser talks to these services directly.
export const revalidate = 300;

export async function GET() {
  const quietly = <T>(name: string, ask: Promise<T>, otherwise: T) =>
    ask.catch((error: unknown) => {
      console.warn(name + " unavailable.", error);
      return otherwise;
    });
  const [weather, launches, games] = await Promise.all([
    quietly("Weather", getWeather(), null),
    quietly("Launches", getLaunches(), []),
    quietly("Schedule", getGames(), []),
  ]);
  const today: Live = {
    made: new Date().toISOString(),
    weather,
    launches,
    games,
  };
  return Response.json(today, { headers: { "X-Robots-Tag": "noindex" } });
}
