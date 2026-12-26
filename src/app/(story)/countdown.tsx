"use client";
import { useEffect, useState } from "react";
import { nextLaunch, useLive } from "./live";
import s from "./story.module.css";

const two = (n: number) => String(n).padStart(2, "0");
function clock(seconds: number) {
  const left = Math.max(0, Math.ceil(seconds));
  return [left / 3600, (left / 60) % 60, left % 60]
    .map((n) => two(Math.floor(n)))
    .join(":");
}

// On a launch day the last chapter says what the monitor is counting down to.
// It only appears when someone has announced an exact time.
export function Countdown() {
  const { launches } = useLive();
  const [now, setNow] = useState(0);
  const waiting = launches.length > 0;
  useEffect(() => {
    if (!waiting) return;
    const tick = () => setNow(Date.now());
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [waiting]);
  const launch = now ? nextLaunch(now) : undefined;
  if (!launch) return null;
  const left = (Date.parse(launch.at) - now) / 1000;
  return (
    // The chapter is a live region. Don’t read out every second.
    <p className={s.countdown} aria-live="off">
      {left > 0 ? (
        <>
          <span>T−{clock(left)}</span> until {launch.rocket} lifts off for real.
        </>
      ) : (
        <>Somewhere, {launch.rocket} just lifted off for real.</>
      )}
    </p>
  );
}
