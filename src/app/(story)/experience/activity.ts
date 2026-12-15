const day = 86400000;
export type Activity = {
  date: string;
  contributions: number;
  tokens: number | null;
};

export function datesForYear() {
  const today = Date.parse(
    new Intl.DateTimeFormat("en-CA", {
      timeZone: "America/New_York",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(new Date()),
  );
  return Array.from({ length: 365 }, (_, i) =>
    new Date(today - (364 - i) * day).toISOString().slice(0, 10),
  );
}

export function activityLevels(days: Activity[]) {
  const gitPeak = Math.max(1, ...days.map((d) => d.contributions));
  const tokenPeak = Math.max(1, ...days.map((d) => d.tokens ?? 0));
  return days.map(
    (d) => (d.contributions / gitPeak + (d.tokens ?? 0) / tokenPeak) / 2,
  );
}
