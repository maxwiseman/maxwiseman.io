"use client";
import { useHoliday } from "./holidays/today";
import { gameToday, useLive, type Score as Points } from "./live";
import s from "./story.module.css";

const time = new Intl.DateTimeFormat("en-US", {
  hour: "numeric",
  minute: "2-digit",
  timeZoneName: "short",
});
const ordinals = ["", "1st", "2nd", "3rd", "4th"];
function moment({ pause, period, clock }: Points) {
  if (pause) return pause === "half" ? "at halftime" : "in a delay";
  return period > 4
    ? "in overtime"
    : `with ${clock} left in the ${ordinals[period]}`;
}

// The score in words, for anyone who can’t see the board or its small print.
export function Score() {
  const { score } = useLive();
  const holiday = useHoliday();
  const game = holiday === "gameday" ? gameToday() : undefined;
  if (!game) return null;
  const { opponent } = game;
  const numbers = score && (
    <span>
      {score.us}–{score.them}
    </span>
  );
  function words() {
    if (!score) return <>Tennessee plays {opponent} at home today.</>;
    const lead = Math.sign(score.us - score.them);
    if (score.state === "over")
      return lead > 0 ? (
        <>
          {numbers} Tennessee beat {opponent}.
        </>
      ) : (
        <>
          {numbers} Tennessee lost to {opponent}. It’s fine.
        </>
      );
    if (score.state === "playing")
      return (
        <>
          {numbers} Tennessee{" "}
          {lead > 0 ? "leads" : lead < 0 ? "trails" : "is tied with"} {opponent}{" "}
          {moment(score)}.
        </>
      );
    return score.kickoff ? (
      <>
        <span>{time.format(new Date(score.kickoff))}</span> Tennessee kicks off
        against {opponent}.
      </>
    ) : (
      <>Tennessee plays {opponent} at home today.</>
    );
  }
  return (
    // The chapter is a live region. Don’t read out every update.
    <p className={s.countdown} aria-live="off">
      {words()}
    </p>
  );
}
