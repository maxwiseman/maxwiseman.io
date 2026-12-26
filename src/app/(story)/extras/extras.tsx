"use client";
import { useEffect } from "react";
import { useLive } from "../live";

// Five quick clicks on the logo knock it off the page.
function watchLogo() {
  let clicks = 0,
    last = -Infinity;
  function count({ target, timeStamp }: MouseEvent) {
    if (!(target instanceof Element && target.closest("[data-logo]"))) return;
    clicks = timeStamp - last < 2200 ? clicks + 1 : 1;
    last = timeStamp;
    if (clicks < 5) return;
    clicks = 0;
    void import("./tumble").then(
      ({ tumble }) => tumble(),
      () => undefined,
    );
  }
  addEventListener("click", count);
  return () => removeEventListener("click", count);
}

// Things that work on every page.
export function Extras() {
  // Keep an eye on the weather, the launch pad and the football schedule.
  useLive();
  useEffect(watchLogo, []);
  return null;
}
