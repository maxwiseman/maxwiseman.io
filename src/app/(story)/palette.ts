import { useSyncExternalStore } from "react";

export const darkScheme = "(prefers-color-scheme: dark)";

// next-themes resolves system, local overrides, and changes in another tab
// onto the same root class before the browser paints.
export function isDark() {
  return document.documentElement.classList.contains("dark");
}

const listeners = new Set<() => void>();
let observer: MutationObserver | undefined;
export function watchPalette(listener: () => void) {
  if (!observer) {
    let previous = isDark();
    observer = new MutationObserver(() => {
      const dark = isDark();
      if (previous === dark) return;
      previous = dark;
      for (const notify of listeners) notify();
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });
  }
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (!listeners.size) {
      observer?.disconnect();
      observer = undefined;
    }
  };
}

export function useDarkMode() {
  return useSyncExternalStore(watchPalette, isDark, () => undefined);
}

// CSS owns the two grayscale values. Read them when painting a new canvas
// or changing appearance, never in the animation loop.
function readPalette() {
  const style = getComputedStyle(document.documentElement);
  const paper = Number(style.getPropertyValue("--paper-gray"));
  const ink = Number(style.getPropertyValue("--ink-gray"));
  return {
    paper: `rgb(${paper}, ${paper}, ${paper})`,
    ink: `rgb(${ink}, ${ink}, ${ink})`,
    background: paper / 255,
    foreground: ink / 255,
    dark: ink > paper,
  };
}

let cached: ReturnType<typeof readPalette> | undefined;
export function palette() {
  if (!cached || cached.dark !== isDark()) cached = readPalette();
  return cached;
}
