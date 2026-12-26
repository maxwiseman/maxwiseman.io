"use client";
import { useEffect, useState } from "react";
import {
  holidayNamed,
  holidays,
  season,
  upcoming,
  type HolidayId,
} from "./calendar";
import { hideEggs, useFoundEggs } from "./eggs";
import { eggs } from "./sprites";
import { chooseHoliday, surprise, useHoliday, type Choice } from "./today";
import s from "../tuning.module.css";

const key = "lattice.holiday";
function readChoice(): Choice {
  try {
    const saved = localStorage.getItem(key);
    if (saved === "off") return saved;
    return holidays.find(({ id }) => id === saved)?.id ?? "auto";
  } catch {
    return "auto";
  }
}

// Like the other settings, a saved choice only applies while the panel is
// enabled. Everyone else follows the calendar.
export function useHolidayChoice() {
  const [choice, setChoice] = useState(readChoice);
  useEffect(() => {
    try {
      if (choice === "auto") localStorage.removeItem(key);
      else localStorage.setItem(key, choice);
    } catch {}
    chooseHoliday(choice);
  }, [choice]);
  useEffect(() => () => chooseHoliday("auto"), []);
  return [choice, setChoice] as const;
}

const notes: Record<HolidayId, { hint: string; surprise: string }> = {
  valentines: {
    hint: "Catch a heart, or click the page to draw one.",
    surprise: "Send all the hearts",
  },
  "st-patricks": {
    hint: "Find the clover with four leaves and click it.",
    surprise: "Pour out the gold",
  },
  easter: {
    hint: "Six eggs are hidden in the margins across the site. One only comes out in dark mode.",
    surprise: "Call the rabbit",
  },
  independence: {
    hint: "Click the page to launch a shell.",
    surprise: "Light the finale",
  },
  halloween: {
    hint: "Move the pointer close to a sleeping bat.",
    surprise: "Wake the colony",
  },
  thanksgiving: {
    hint: "Try to catch the turkey at the bottom of the page.",
    surprise: "Start a stampede",
  },
  christmas: {
    hint: "Plow the snow at the bottom of the page, or click to throw a snowball.",
    surprise: "Send the sleigh",
  },
  "new-year": {
    hint: "Click the page to launch a shell. On December 31, the countdown starts by itself ten seconds before midnight.",
    surprise: "Count down from ten",
  },
};

const format = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
});
// A formatted range adds both years when it crosses into January.
const span = (first: Date, last: Date) =>
  first.getMonth() === last.getMonth()
    ? format.formatRange(first, last)
    : `${format.format(first)} – ${format.format(last)}`;

export function HolidayControls({
  choice,
  setChoice,
}: {
  choice: Choice;
  setChoice: (choice: Choice) => void;
}) {
  const active = useHoliday();
  const found = useFoundEggs();
  const [now] = useState(() => new Date());
  const next = upcoming(now);
  const [reduced] = useState(
    () => matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const option = (value: Choice, name: string, detail?: string) => (
    <label key={value} className={`${s.idle} ${s.choice}`}>
      <input
        type="radio"
        name="holiday"
        checked={choice === value}
        onChange={() => setChoice(value)}
      />
      {name}
      {detail && <small>{detail}</small>}
    </label>
  );
  return (
    <fieldset className={s.holidays}>
      <legend className={s.category}>Show</legend>
      {option("auto", "Follow the calendar")}
      {option("off", "Off")}
      <p>
        {choice === "auto" && active
          ? `${holidayNamed(active).name} is on now. `
          : ""}
        {holidayNamed(next.id).name} is next, on {format.format(next.first)}.
      </p>
      <h3 className={s.category}>Preview</h3>
      {holidays.map(({ id, name }) => {
        const { first, last } = season(id, now);
        return option(id, name, span(first, last));
      })}
      {active && (
        <>
          <button className={s.test} disabled={reduced} onClick={surprise}>
            {notes[active].surprise}
          </button>
          <p>{notes[active].hint}</p>
          <p>
            {reduced
              ? "Reduced motion keeps the portrait’s outfit and hides everything that moves."
              : "Launching the rocket in the last chapter also sets off the surprise."}
          </p>
          {active === "easter" && (
            <button
              className={s.test}
              disabled={!found.length}
              onClick={hideEggs}
            >
              Hide the eggs again ({found.length} of {eggs.length} found)
            </button>
          )}
        </>
      )}
    </fieldset>
  );
}
