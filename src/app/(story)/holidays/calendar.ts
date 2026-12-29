// Every date here is in the visitor’s own time zone. Months count from one.
const day = (year: number, month: number, date: number) =>
  new Date(year, month - 1, date);

// Anonymous Gregorian computus.
function easter(year: number) {
  const a = year % 19,
    b = Math.floor(year / 100),
    c = year % 100;
  const d = b - Math.floor(b / 4) - Math.floor((8 * b + 13) / 25);
  const h = (19 * a + d + 15) % 30;
  const l = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - h - (c % 4)) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const n = h + l - 7 * m + 114;
  return day(year, Math.floor(n / 31), (n % 31) + 1);
}

function thanksgiving(year: number) {
  const first = day(year, 11, 1).getDay();
  return day(year, 11, 22 + ((11 - first) % 7));
}

function shift(date: Date, days: number) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
}

// Each season starts at midnight and runs for a number of whole days. New
// Year’s belongs to the year of its first day. Seasons never overlap.
export const holidays = [
  {
    id: "valentines",
    name: "Valentine’s Day",
    greeting: "Happy Valentine’s Day!",
    days: 3,
    start: (year: number) => day(year, 2, 12),
  },
  {
    id: "st-patricks",
    name: "St. Patrick’s Day",
    greeting: "Happy St. Patrick’s Day!",
    days: 2,
    start: (year: number) => day(year, 3, 16),
  },
  {
    id: "easter",
    name: "Easter",
    greeting: "Happy Easter! There are six eggs hidden around the site.",
    days: 4,
    start: (year: number) => shift(easter(year), -2),
  },
  {
    id: "independence",
    name: "Independence Day",
    greeting: "Happy Fourth of July!",
    days: 3,
    start: (year: number) => day(year, 7, 2),
  },
  {
    id: "halloween",
    name: "Halloween",
    greeting: "Happy Halloween!",
    days: 7,
    start: (year: number) => day(year, 10, 25),
  },
  {
    id: "thanksgiving",
    name: "Thanksgiving",
    greeting: "Happy Thanksgiving!",
    days: 5,
    start: (year: number) => shift(thanksgiving(year), -1),
  },
  {
    id: "christmas",
    name: "Christmas",
    greeting: "Merry Christmas!",
    days: 9,
    start: (year: number) => day(year, 12, 18),
  },
  {
    id: "birthday",
    name: "Max’s birthday",
    greeting: "It’s my birthday!",
    days: 1,
    start: (year: number) => day(year, 12, 29),
  },
  {
    id: "new-year",
    name: "New Year’s",
    greeting: "Happy New Year!",
    days: 2,
    start: (year: number) => day(year, 12, 31),
  },
] as const;

export type HolidayId = (typeof holidays)[number]["id"];

// A home game is dressed up like a holiday, but it comes from the football
// schedule instead of the calendar.
const gameday = {
  id: "gameday",
  name: "Game day",
  greeting: "It’s football time in Tennessee!",
} as const;
export type Occasion = HolidayId | typeof gameday.id;
export const occasionNamed = (id: Occasion) =>
  id === gameday.id ? gameday : holidays.find((h) => h.id === id)!;

export function holidayOn(date: Date): HolidayId | null {
  for (const { id, days, start } of holidays)
    for (const year of [date.getFullYear(), date.getFullYear() - 1]) {
      const first = start(year);
      if (date >= first && date < shift(first, days)) return id;
    }
  return null;
}

// The current season, or the next one if it has already passed this year.
export function season(id: HolidayId, now: Date) {
  const { days, start } = holidays.find((h) => h.id === id)!;
  for (let year = now.getFullYear() - 1; ; year++) {
    const first = start(year);
    if (now < shift(first, days))
      return { first, last: shift(first, days - 1) };
  }
}

export function upcoming(now: Date) {
  return holidays
    .map(({ id }) => ({ id, ...season(id, now) }))
    .filter(({ first }) => first > now)
    .sort((a, b) => a.first.getTime() - b.first.getTime())[0]!;
}

// The year being celebrated. Previews in any other month look ahead.
export function newYear(now: Date) {
  return now.getFullYear() + (now.getMonth() === 0 ? 0 : 1);
}
export const nextMidnight = (now: Date) => shift(now, 1);
