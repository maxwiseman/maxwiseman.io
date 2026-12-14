import { defaults, type Settings } from "./lattice/settings";

export const controls = [
  ["distance", "Scroll distance", 0.5, 4, 0.1, " screens"],
  ["rotation", "Rotation", 0, 720, 15, "°"],
  ["ramp", "Speed ramp", 0, 100, 5, "%"],
  ["tilt", "Mouse tilt", 0, 12, 0.1, "°"],
  ["morph", "Morph time", 250, 2200, 10, " ms"],
  ["density", "Grid density", 50, 150, 5, "%"],
  ["size", "Square size", 50, 150, 5, "%"],
] as const;

export function readSettings() {
  const values = { ...defaults };
  try {
    const saved = JSON.parse(
      localStorage.getItem("lattice.controls") ?? "{}",
    ) as Partial<Settings>;
    for (const [key, , min, max] of controls) {
      const n = saved[key];
      if (typeof n === "number" && n >= min && n <= max) values[key] = n;
    }
    if (typeof saved.idle === "boolean") values.idle = saved.idle;
  } catch {
    /* Private browsing can disable storage. */
  }
  return values;
}

export const waveDefaults = {
  duration: 700,
  spread: 100,
  blocks: 100,
  variation: 100,
  growth: 4.6,
  ramp: 100,
};
export const waveControls = [
  ["duration", "Wipe time", 200, 1200, 10, " ms"],
  ["spread", "Wave thickness", 40, 125, 5, "%"],
  ["growth", "Center contrast", 1, 8, 0.1, ""],
  ["blocks", "Block size", 50, 180, 5, "%"],
  ["variation", "Edge variation", 0, 150, 5, "%"],
  ["ramp", "Speed ramp", 0, 100, 5, "%"],
] as const;

export function readWave() {
  const values = { ...waveDefaults };
  try {
    const saved = JSON.parse(localStorage.getItem("lattice.wave") ?? "{}");
    for (const [key, , min, max] of waveControls) {
      const n = saved[key];
      if (typeof n === "number" && n >= min && n <= max) values[key] = n;
    }
  } catch {}
  return values;
}

export const imageDefaults = {
  pitch: 5,
  minimum: 20,
  ink: 100,
  contrast: 100,
  reveal: 740,
  travel: 100,
};
export type ImageSettings = typeof imageDefaults;
export const imageControls = [
  ["pitch", "Image block size", 3, 16, 0.5, " px"],
  ["minimum", "Minimum square", 0, 50, 1, "%"],
  ["ink", "Square size", 50, 140, 5, "%"],
  ["contrast", "Contrast", 40, 180, 5, "%"],
  ["reveal", "Reveal time", 200, 1500, 10, " ms"],
  ["travel", "Block travel", 0, 200, 5, "%"],
] as const;
export function readImages() {
  const values = { ...imageDefaults };
  try {
    const saved = JSON.parse(localStorage.getItem("lattice.images") ?? "{}");
    for (const [key, , min, max] of imageControls) {
      const n = saved[key];
      if (typeof n === "number" && n >= min && n <= max) values[key] = n;
    }
  } catch {}
  return values;
}
// The lazy panel applies saved preferences only after it is enabled.
// Without it, every renderer uses the published settings.
export const previewSettings = { wave: waveDefaults, images: imageDefaults };

export const imagesChanged = "lattice-images-changed";

export const resetPreviews = "lattice-reset-previews";
