import { useSyncExternalStore } from "react";
import type { Scene } from "../lattice/scenes";
import { holidayOn, nextMidnight, type HolidayId } from "./calendar";

// The debug panel can pick a holiday or turn them off. Everyone else gets
// whatever their own clock says.
export type Choice = "auto" | "off" | HolidayId;
let choice: Choice = "auto";
// Each holiday has its own model for the introduction. The panel can put a
// hat on the portrait instead.
export type Look = "model" | "costume";
let look: Look = "model";
let today: HolidayId | null | undefined;
let midnight = 0;
const listeners = new Set<() => void>();

export function currentHoliday() {
  if (choice === "off") return null;
  if (choice !== "auto") return choice;
  if (today === undefined) today = holidayOn(new Date());
  return today;
}
export const onTheDay = () => choice === "auto";

// Re-read the clock when the date changes with the page open, and after a
// sleeping laptop or background tab has missed its timer.
function check() {
  if (document.hidden) return;
  const before = currentHoliday();
  today = holidayOn(new Date());
  if (currentHoliday() !== before) listeners.forEach((notify) => notify());
  clearTimeout(midnight);
  const now = new Date();
  midnight = window.setTimeout(
    check,
    nextMidnight(now).getTime() - now.getTime() + 20,
  );
}
function watch(listener: () => void) {
  if (!listeners.size) {
    document.addEventListener("visibilitychange", check);
    queueMicrotask(check);
  }
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (!listeners.size) {
      document.removeEventListener("visibilitychange", check);
      clearTimeout(midnight);
    }
  };
}
export function chooseHoliday(next: Choice) {
  if (next === choice) return;
  choice = next;
  listeners.forEach((notify) => notify());
}
export const useChoice = () =>
  useSyncExternalStore(
    watch,
    () => choice,
    () => choice,
  );

export const currentLook = () => look;
export function chooseLook(next: Look) {
  if (next === look) return;
  look = next;
  listeners.forEach((notify) => notify());
}

// The pages are static, so the holiday appears once the browser takes over.
export function useHoliday() {
  return useSyncExternalStore(watch, currentHoliday, () => null);
}

export function useLook() {
  return useSyncExternalStore(watch, currentLook, currentLook);
}

const surprised = "lattice-holiday-surprise";
export function surprise() {
  window.dispatchEvent(new Event(surprised));
}
export function onSurprise(listener: () => void) {
  window.addEventListener(surprised, listener);
  return () => window.removeEventListener(surprised, listener);
}

// The story lends its stage to a guest model. Other pages have no stage.
let stage: ((view?: Scene) => void) | undefined;
export function lendStage(invite: NonNullable<typeof stage>) {
  stage = invite;
  return () => {
    if (stage === invite) stage = undefined;
  };
}
export function invite(view?: Scene) {
  stage?.(view);
  return !!stage;
}
