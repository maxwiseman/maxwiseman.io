import "server-only";

import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { unstable_cache } from "next/cache";
import { datesForYear } from "./activity";

const query = `query PortfolioActivity($from: DateTime!, $to: DateTime!) {
  user(login: "maxwiseman") {
    contributionsCollection(from: $from, to: $to) {
      contributionCalendar {
        weeks {
          contributionDays { date contributionCount }
        }
      }
    }
  }
}`;

type Result = {
  errors?: unknown[];
  data?: {
    user?: {
      contributionsCollection: {
        contributionCalendar: {
          weeks: {
            contributionDays: { date: string; contributionCount: number }[];
          }[];
        };
      };
    } | null;
  };
};

async function request(from: string, to: string): Promise<Result> {
  const token = process.env.GITHUB_CONTRIBUTIONS_TOKEN;
  if (token) {
    const response = await fetch("https://api.github.com/graphql", {
      method: "POST",
      headers: {
        Authorization: "Bearer " + token,
        "Content-Type": "application/json",
        "User-Agent": "maxwiseman.io",
      },
      body: JSON.stringify({ query, variables: { from, to } }),
      signal: AbortSignal.timeout(5000),
      cache: "no-store",
    });
    if (!response.ok) throw new Error("GitHub HTTP " + response.status);
    return response.json();
  }
  // Keep the developer's GitHub credentials in the CLI's own keychain.
  if (process.env.NODE_ENV === "development" && !process.env.VERCEL) {
    const { stdout } = await promisify(execFile)(
      "gh",
      [
        "api",
        "--hostname",
        "github.com",
        "graphql",
        "-f",
        "query=" + query,
        "-f",
        "from=" + from,
        "-f",
        "to=" + to,
      ],
      { timeout: 5000 },
    );
    return JSON.parse(stdout);
  }
  throw new Error("Missing GITHUB_CONTRIBUTIONS_TOKEN");
}

// Only cache complete, validated calendars. GraphQL can return errors on HTTP 200.
export const getContributions = unstable_cache(
  async () => {
    const dates = datesForYear();
    const result = await request(
      dates[0] + "T00:00:00Z",
      dates.at(-1) + "T23:59:59Z",
    );
    const weeks =
      result.data?.user?.contributionsCollection.contributionCalendar.weeks;
    if (!weeks || result.errors?.length)
      throw new Error("GitHub calendar unavailable");
    const counts = new Map(
      weeks.flatMap((week) =>
        week.contributionDays.map(
          (day) => [day.date, day.contributionCount] as const,
        ),
      ),
    );
    return dates.map((date) => {
      const contributions = counts.get(date);
      if (
        contributions === undefined ||
        !Number.isSafeInteger(contributions) ||
        contributions < 0
      )
        throw new Error("Incomplete GitHub calendar");
      return { date, contributions };
    });
  },
  ["maxwiseman-contributions", query],
  { revalidate: 900 },
);
