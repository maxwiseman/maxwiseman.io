export type Activity = {
  date: string;
  contributions: number;
  tokens: number | null;
};

export function activityLevels(days: Activity[]) {
  const gitPeak = Math.max(1, ...days.map((d) => d.contributions));
  const tokenPeak = Math.max(1, ...days.map((d) => d.tokens ?? 0));
  return days.map(
    (d) => (d.contributions / gitPeak + (d.tokens ?? 0) / tokenPeak) / 2,
  );
}
