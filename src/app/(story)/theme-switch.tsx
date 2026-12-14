"use client";

import { useTheme } from "next-themes";
import { useContext } from "react";
import { darkScheme, isDark, useDarkMode } from "./palette";
import { PageWave } from "./page-wipe";
import s from "./story.module.css";

export function ThemeSwitch() {
  const { setTheme, theme } = useTheme();
  const wipe = useContext(PageWave);
  const dark = useDarkMode();
  const label =
    dark === undefined
      ? "Toggle color theme"
      : dark
        ? "Switch to light mode"
        : "Switch to dark mode";

  function toggle() {
    const targetDark = !isDark();
    const followsSystem = targetDark === matchMedia(darkScheme).matches;
    const choice = followsSystem ? "system" : targetDark ? "dark" : "light";
    wipe(() => setTheme(choice));
  }

  return (
    <button
      className={s.themeSwitch}
      type="button"
      onClick={toggle}
      aria-label={label}
      title={
        dark !== undefined && theme === "system"
          ? label + " (currently following system)"
          : label
      }
    >
      <svg
        width="20"
        height="20"
        viewBox="0 0 20 20"
        fill="currentColor"
        aria-hidden="true"
      >
        <path
          className={s.moon}
          d="M6 1H11V3H9V5H8V9H9V11H11V12H15V11H17V9H19V14H17V16H15V18H12V19H7V18H5V17H3V15H2V13H1V7H2V5H4V3H6Z M15 1H17V3H19V5H17V7H15V5H13V3H15Z"
        />
        <path
          className={s.sun}
          d="M9 0H11V4H9Z M9 16H11V20H9Z M0 9H4V11H0Z M16 9H20V11H16Z M3 3H6V6H3Z M14 3H17V6H14Z M3 14H6V17H3Z M14 14H17V17H14Z M8 5H12V6H14V8H15V12H14V14H12V15H8V14H6V12H5V8H6V6H8Z"
        />
      </svg>
    </button>
  );
}
