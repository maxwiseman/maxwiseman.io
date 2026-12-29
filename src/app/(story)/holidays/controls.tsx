"use client";
import { useEffect, useState } from "react";
import {
  occasionNamed,
  holidays,
  season,
  upcoming,
  type Occasion,
} from "./calendar";
import { hideEggs, useFoundEggs } from "./eggs";
import { eggs } from "./sprites";
import {
  chooseHoliday,
  chooseLook,
  surprise,
  useChoice,
  useHoliday,
  useLook,
  type Choice,
  type Look,
} from "./today";
import s from "../tuning.module.css";

const key = "lattice.holiday";
const lookKey = "lattice.holiday.look";
function readChoice(): Choice {
  try {
    const saved = localStorage.getItem(key);
    if (saved === "off") return saved;
    return holidays.find(({ id }) => id === saved)?.id ?? "auto";
  } catch {
    return "auto";
  }
}

function readLook(): Look {
  try {
    return localStorage.getItem(lookKey) === "costume" ? "costume" : "model";
  } catch {
    return "model";
  }
}

// Like the other settings, a saved choice only applies while the panel is
// enabled. Everyone else follows the calendar.
export function useHolidayChoice() {
  // The console can start a party too, so the choice lives outside the panel.
  const choice = useChoice();
  useEffect(() => {
    const saved = readChoice();
    if (saved !== "auto") chooseHoliday(saved);
    chooseLook(readLook());
    return () => {
      chooseHoliday("auto");
      chooseLook("model");
    };
  }, []);
  function choose(next: Choice) {
    try {
      if (next === "auto") localStorage.removeItem(key);
      else localStorage.setItem(key, next);
    } catch {}
    chooseHoliday(next);
  }
  return [choice, choose] as const;
}

const notes: Record<
  Occasion,
  { model: string; hint: string; surprise: string }
> = {
  valentines: {
    model: "Move closer and its heart races. Click to open the letter.",
    hint: "Catch a heart, or click the page to draw one.",
    surprise: "Send all the hearts",
  },
  "st-patricks": {
    model:
      "Coins hop under the pointer. Click to toss the gold, or strum the rainbow.",
    hint: "Find the clover with four leaves and click it.",
    surprise: "Pour out the gold",
  },
  easter: {
    model: "Brush past the egg to rock it. Click and see who’s inside.",
    hint: "Six eggs are hidden in the margins across the site. One only comes out in dark mode.",
    surprise: "Call the rabbit",
  },
  independence: {
    model: "Swipe across the bell to swing it, or click to ring it.",
    hint: "Click the page to launch a shell.",
    surprise: "Light the finale",
  },
  halloween: {
    model: "The ghost follows the pointer. Click it a few times.",
    hint: "Move the pointer close to a sleeping bat.",
    surprise: "Wake the colony",
  },
  thanksgiving: {
    model: "The turkey fans its tail as you get closer. Click to startle it.",
    hint: "Try to catch the turkey at the bottom of the page.",
    surprise: "Start a stampede",
  },
  christmas: {
    model: "The sleigh steers toward the pointer. Click for a loop.",
    hint: "Plow the snow at the bottom of the page, or click to throw a snowball.",
    surprise: "Send the sleigh",
  },
  birthday: {
    model:
      "Swipe across the candles, or click to blow them all out. Keep trying.",
    hint: "Click a balloon to pop it, or click the page to blow one up. Some have a present tied to them.",
    surprise: "Let the balloons go",
  },
  "new-year": {
    model: "The pointer is a lamp. Drag to spin the ball, or click to drop it.",
    hint: "Click the page to launch a shell. On December 31, the countdown starts by itself ten seconds before midnight.",
    surprise: "Count down from ten",
  },
  gameday: {
    model:
      "The board has the real score. Click where you want to kick a field goal.",
    hint: "Swipe across the crowd to start the wave, or click the page to throw them a football.",
    surprise: "Take the goalposts to the river",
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
  const look = useLook();
  function dress(next: Look) {
    try {
      if (next === "model") localStorage.removeItem(lookKey);
      else localStorage.setItem(lookKey, next);
    } catch {}
    chooseLook(next);
  }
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
        {active === "gameday" || (choice === "auto" && active)
          ? `${occasionNamed(active).name} is on now. `
          : ""}
        {occasionNamed(next.id).name} is next, on {format.format(next.first)}.
      </p>
      <h3 className={s.category}>Introduction</h3>
      {(
        [
          ["model", "Holiday model"],
          ["costume", "Portrait in a hat"],
        ] as const
      ).map(([value, name]) => (
        <label key={value} className={`${s.idle} ${s.choice}`}>
          <input
            type="radio"
            name="look"
            checked={look === value}
            onChange={() => dress(value)}
          />
          {name}
        </label>
      ))}
      {active && look === "model" && <p>{notes[active].model}</p>}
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
              ? "Reduced motion shows the model at rest and hides everything that moves."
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
