import type { StorySession } from "../debug-host";
import { occasionNamed, holidays } from "../holidays/calendar";
import { chooseHoliday, currentHoliday } from "../holidays/today";
import { live } from "../live";
import {
  isSky,
  practicing,
  pretendGame,
  pretendSky,
  pretendTouchdown,
  skies,
} from "./pretend";
import { startLife } from "./signals";

const letters = (name: string) => name.toLowerCase().replace(/[^a-z0-9]/g, "");
const nicknames = {
  "4th": "july",
  fourth: "july",
  xmas: "christmas",
  bday: "birthday",
};
const calm = "The models are holding still here.";
const list = (names: string[]) => names.map((name) => `"${name}"`).join(", ");

// Everything on `mw` in the console. Each command answers in a sentence.
export function commands(
  story: () => StorySession | undefined,
  debug: () => void,
  go: (path: string) => void,
) {
  // Run something on the homepage, or say why it can’t.
  function onStage(act: (stage: StorySession["controller"]) => string) {
    const stage = story();
    if (!stage) return "That one’s on the homepage.";
    if (!stage.interactive) return calm;
    return act(stage.controller);
  }
  return {
    debug: () => debug(),
    help() {
      console.info(
        [
          "mw.debug()              Open the debug panel",
          "mw.launch()             Launch the rocket",
          'mw.party("halloween")   Start a holiday early, or leave it to chance',
          "",
          "There are a few more. They’re not hard to find.",
        ].join("\n"),
      );
    },
    launch: () =>
      onStage((stage) => {
        stage.perform(6);
        return "Go for launch.";
      }),
    party(name?: string) {
      const now = currentHoliday();
      const others = holidays.filter(({ id }) => id !== now);
      let next = others[Math.floor(Math.random() * others.length)];
      if (name !== undefined) {
        let wanted = letters(String(name));
        if (wanted === "off") {
          chooseHoliday("auto");
          return "Back to the calendar.";
        }
        for (const [nickname, id] of Object.entries(nicknames))
          if (wanted.includes(nickname)) wanted = id;
        if (wanted.includes("july")) wanted = "independence";
        next = wanted
          ? holidays.find(
              ({ id, name }) =>
                letters(id).includes(wanted) || letters(name).includes(wanted),
            )
          : undefined;
      }
      if (!next) return `Try ${list(holidays.map(({ id }) => id))} or "off".`;
      chooseHoliday(next.id);
      return `${occasionNamed(next.id).greeting} mw.party("off") puts it away.`;
    },
    // The rest are for people who look.
    nap: () =>
      onStage((stage) => {
        if (currentHoliday()) return "The portrait has the day off.";
        stage.rest();
        return "Shh.";
      }),
    gravity() {
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) return calm;
      void import("./tumble").then(({ tumble }) => tumble());
      return "It was only holding on by habit.";
    },
    weather(name?: string) {
      const wanted = name === undefined ? "" : letters(String(name));
      if (isSky(wanted)) {
        pretendSky(wanted);
        story()?.controller.jump(2);
        return `${skies[wanted].words} on the old laptop.`;
      }
      if (wanted === "off") {
        pretendSky();
        return "Back to Knoxville’s real sky.";
      }
      const { weather } = live();
      // Only a report with a time on it is real.
      const report = weather?.at
        ? weather.words +
          (weather.fahrenheit === null ? "" : `, ${weather.fahrenheit}°F`) +
          " in Knoxville. "
        : "";
      return `${report}Try ${list(Object.keys(skies))} or "off".`;
    },
    gameday() {
      pretendGame(!practicing());
      return practicing()
        ? "It’s football time in Tennessee! Try mw.touchdown()."
        : "Back to the real schedule.";
    },
    touchdown() {
      pretendTouchdown();
      return "Seven for the good guys.";
    },
    life() {
      if (!document.querySelector("[data-day]"))
        return "It lives on the experience page.";
      startLife();
      return "It’s alive.";
    },
    abduct() {
      go("/abducted");
      return "Hold still.";
    },
  };
}
export type Commands = ReturnType<typeof commands>;
