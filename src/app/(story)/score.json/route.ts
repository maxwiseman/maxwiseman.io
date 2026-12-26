import { todayInKnoxville } from "../knoxville";
import type { Score } from "../live";
import { getGames, getScore } from "../today.json/sources";

// Browsers only ask while Tennessee is at home. Everyone who asks within the
// same few seconds shares one answer from the CDN.
export const dynamic = "force-dynamic";

const reply = (score: Score | null, cache: string, status = 200) =>
  Response.json(score, {
    status,
    headers: { "Cache-Control": cache, "X-Robots-Tag": "noindex" },
  });

export async function GET() {
  try {
    const games = await getGames();
    const game = games.find(({ day }) => day === todayInKnoxville());
    return game
      ? reply(await getScore(game.id), "public, max-age=0, s-maxage=15")
      : reply(null, "public, max-age=0, s-maxage=300");
  } catch (error) {
    console.warn("Score unavailable.", error);
    return reply(null, "no-store", 502);
  }
}
