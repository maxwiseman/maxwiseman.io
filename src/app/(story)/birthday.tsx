"use client";
import { useHoliday } from "./holidays/today";
import s from "./story.module.css";

// Everyone knows whose day Christmas is. This one needs a line of its own.
export function Birthday() {
  if (useHoliday() !== "birthday") return null;
  return (
    <p className={s.countdown}>
      <span>It’s my birthday.</span> Someone bought trick candles.
    </p>
  );
}
