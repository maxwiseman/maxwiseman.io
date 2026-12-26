// Tennessee plays on Knoxville’s calendar, wherever the reader is. A late game
// belongs to the day it started, so a day here lasts until four in the morning.
const calendar = new Intl.DateTimeFormat("en-CA", {
  timeZone: "America/New_York",
  dateStyle: "short",
});
export const dayInKnoxville = (time: number) => calendar.format(time);
export const todayInKnoxville = () =>
  dayInKnoxville(Date.now() - 4 * 60 * 60 * 1000);
