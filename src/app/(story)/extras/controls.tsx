"use client";
import { usePathname } from "next/navigation";
import { useContext, useState } from "react";
import type { StorySession } from "../debug-host";
import { useHoliday } from "../holidays/today";
import { todayInKnoxville } from "../knoxville";
import { useLive } from "../live";
import { PageLink, PageWave } from "../page-wipe";
import {
  moments,
  practicing,
  pretendGame,
  pretendLaunch,
  pretendSky,
  pretendTouchdown,
  skies,
  type Moment,
  type Sky,
} from "./pretend";
import { startLife } from "./signals";
import s from "../tuning.module.css";

const moment = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  hour: "numeric",
  minute: "2-digit",
});
const date = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  timeZone: "UTC",
});

const occasions: Record<Moment, string> = {
  before: "Before kickoff",
  playing: "Third quarter",
  over: "After a win",
};

export function ExtraControls({ story }: { story?: StorySession }) {
  const { weather, launches, games, score } = useLive();
  const holiday = useHoliday();
  const path = usePathname();
  const wipe = useContext(PageWave);
  const [reduced] = useState(
    () => matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const today = todayInKnoxville();
  const launch = launches[0],
    game = games.find(({ day }) => day >= today);
  const chosen = (Object.keys(skies) as Sky[]).find(
    (name) => skies[name] === weather,
  );
  const option = (name: Sky | undefined, label: string) => (
    <label key={label} className={`${s.idle} ${s.choice}`}>
      <input
        type="radio"
        name="sky"
        checked={chosen === name}
        onChange={() => {
          pretendSky(name);
          story?.controller.jump(2);
        }}
      />
      {label}
    </label>
  );
  const facts = [
    [
      "Knoxville",
      weather &&
        weather.words +
          (weather.fahrenheit === null ? "" : `, ${weather.fahrenheit}°F`),
    ],
    [
      launch?.rocket ?? "Next launch",
      launch && moment.format(new Date(launch.at)),
    ],
    [
      practicing()
        ? "Practice game"
        : game
          ? `${game.opponent} at Tennessee`
          : "Next home game",
      score && game?.day === today
        ? `${score.us}–${score.them}`
        : game && date.format(new Date(game.day)),
    ],
  ];
  return (
    <div className={s.extras}>
      <h3 className={s.category}>Right now</h3>
      <dl className={s.facts}>
        {facts.map(([name, value]) => (
          <div key={name}>
            <dt>{name}</dt>
            <dd>{value ?? "Nothing yet"}</dd>
          </div>
        ))}
      </dl>
      <h3 className={s.category}>Laptop weather</h3>
      {option(undefined, "Knoxville’s sky")}
      {(Object.keys(skies) as Sky[]).map((name) =>
        option(name, skies[name].words),
      )}
      <p>
        On the homepage, the second-grade laptop shows the sky over Knoxville,
        with the sun and moon where they are now.
      </p>
      <h3 className={s.category}>Rocket</h3>
      <button
        className={s.test}
        disabled={!story?.interactive}
        onClick={() => {
          pretendLaunch(11);
          story?.controller.jump(6);
        }}
      >
        Count down from ten
      </button>
      <p>
        The day before a real launch, the monitor on the homepage counts down
        and the model leaves at the same moment.
      </p>
      <h3 className={s.category}>Game day</h3>
      <label className={`${s.idle} ${s.choice}`}>
        <input
          type="checkbox"
          checked={practicing()}
          onChange={(event) => pretendGame(event.target.checked)}
        />
        Tennessee is at home today
      </label>
      {practicing() && (
        <>
          {(Object.keys(moments) as Moment[]).map((moment) => (
            <label key={moment} className={`${s.idle} ${s.choice}`}>
              <input
                type="radio"
                name="moment"
                checked={score?.state === moment}
                onChange={() => pretendGame(true, moment)}
              />
              {occasions[moment]}
            </label>
          ))}
          <button className={s.test} onClick={pretendTouchdown}>
            Score a touchdown
          </button>
        </>
      )}
      <button className={s.test} disabled={reduced} onClick={() => wipe()}>
        Preview wipe ↑
      </button>
      <p>
        When Tennessee plays at home, a scoreboard with the live score opens the
        homepage, a crowd sits at the bottom of every page, and pages change
        behind a checkerboard.
      </p>
      <h3 className={s.category}>Hidden</h3>
      <button
        className={s.test}
        disabled={reduced}
        onClick={() => void import("./tumble").then(({ tumble }) => tumble())}
      >
        Drop the logo
      </button>
      <p>Or click it five times. Pick up the pieces and throw them.</p>
      <button
        className={s.test}
        disabled={!story?.interactive || !!holiday}
        onClick={() => story?.controller.rest()}
      >
        Put the portrait to sleep
      </button>
      <p>
        {holiday
          ? "The portrait is away for the holiday. Turn it off under Holidays first."
          : "Or leave the homepage alone for a minute."}
      </p>
      <button
        className={s.test}
        disabled={reduced || path !== "/experience"}
        onClick={startLife}
      >
        Start the Game of Life
      </button>
      <p>
        Or click the darkest square in the legend on the experience page. Draw
        on the page to add more.
      </p>
      <PageLink href="/abducted" prefetch={false} className={s.test}>
        Visit a missing page
      </PageLink>
      <p>Click a number to take it, and click a gap to put one back.</p>
    </div>
  );
}
