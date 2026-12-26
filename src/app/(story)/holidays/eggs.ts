import { useSyncExternalStore } from "react";
import { eggs } from "./sprites";

// Found eggs stay found on this device until the debug panel hides them.
const key = "lattice.eggs";
const none: readonly number[] = [];
let found: readonly number[] | undefined;
const listeners = new Set<() => void>();

function read() {
  if (found) return found;
  found = none;
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(key) ?? "[]");
    if (Array.isArray(saved))
      found = eggs.map((_, id) => id).filter((id) => saved.includes(id));
  } catch {}
  return found;
}
function write(next: readonly number[]) {
  found = next;
  try {
    if (next.length) localStorage.setItem(key, JSON.stringify(next));
    else localStorage.removeItem(key);
  } catch {}
  listeners.forEach((notify) => notify());
}
export function pickUp(id: number) {
  if (!read().includes(id)) write([...read(), id]);
  return read().length;
}
export const hideEggs = () => write(none);
export const useFoundEggs = () =>
  useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => void listeners.delete(listener);
    },
    read,
    () => none,
  );
