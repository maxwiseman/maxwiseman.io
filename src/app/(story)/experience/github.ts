import "server-only";

import { unstable_cache } from "next/cache";

const calendarURL = "https://github.com/users/maxwiseman/contributions";

// The profile lists cells by weekday, with exact counts in separate tooltips.
// Join by ID, then sort by date so we keep GitHub's full calendar window.
function parseCalendar(html: string) {
  const counts = new Map<string, number>();
  for (const [, attrs, label] of html.matchAll(
    /<tool-tip\b([^>]*)>([^<]*)<\/tool-tip>/gi,
  )) {
    const id = attrs?.match(/\sfor="([^"]+)"/)?.[1];
    const amount = label?.trim().match(/^(No|[\d,]+) contributions?\b/i)?.[1];
    if (id && amount) {
      counts.set(
        id,
        amount.toLowerCase() === "no" ? 0 : Number(amount.replaceAll(",", "")),
      );
    }
  }

  const days = [];
  for (const [cell] of html.matchAll(/<td\b[^>]*>/gi)) {
    const date = cell.match(/\sdata-date="(\d{4}-\d{2}-\d{2})"/)?.[1];
    if (!date) continue;
    const id = cell.match(/\sid="([^"]+)"/)?.[1];
    const contributions = id ? counts.get(id) : undefined;
    if (contributions === undefined || !Number.isSafeInteger(contributions)) {
      throw new Error("Missing GitHub contribution count for " + date);
    }
    days.push({ date, contributions });
  }
  days.sort((a, b) => a.date.localeCompare(b.date));

  // Reject partial responses and changed markup before writing to the cache.
  const headline = html.match(
    /id="js-contribution-activity-description"[^>]*>\s*([\d,]+)\s+contributions?\b/i,
  )?.[1];
  const total = days.reduce((sum, day) => sum + day.contributions, 0);
  const first = Date.parse(days[0]?.date ?? "");
  if (
    !headline ||
    Number(headline.replaceAll(",", "")) !== total ||
    days.length < 365 ||
    days.length + new Date(first).getUTCDay() > 53 * 7 ||
    days.some(
      ({ date }, index) => Date.parse(date) !== first + index * 86400000,
    )
  )
    throw new Error("Incomplete GitHub contribution calendar");
  return days;
}

// Cache only the validated counts. Throwing during revalidation lets Next
// continue serving the last complete calendar after a network or markup error.
export const getContributions = unstable_cache(
  async () => {
    const response = await fetch(calendarURL, {
      headers: { Accept: "text/html", "Accept-Language": "en-US" },
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) throw new Error("GitHub HTTP " + response.status);
    return parseCalendar(await response.text());
  },
  [calendarURL],
  { revalidate: 900 },
);
