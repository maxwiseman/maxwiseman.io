export const defaults = {
  distance: 0.9, // viewport heights per turn
  rotation: 60,
  ramp: 90, // percent of easing mixed into linear scroll
  tilt: 3.3,
  morph: 750,
  density: 100,
  size: 100,
  idle: true,
};
export type Settings = typeof defaults;

export function turnRadians(
  travel: number,
  settings: Settings,
  maxRotation = Infinity,
) {
  const t = Math.abs(travel);
  // Smootherstep has zero velocity and acceleration at both ends.
  const eased = t * t * t * (10 + t * (-15 + 6 * t));
  const amount = t + ((eased - t) * settings.ramp) / 100;
  const degrees = Math.min(settings.rotation, maxRotation);
  return (Math.sign(travel) * amount * degrees * Math.PI) / 180;
}

// Allow the same amount of travel in either direction from each resting
// view, and leave space for the last model to turn after the final morph.
export function trackHeight(last: number, distance: number) {
  return `calc(100dvh + ${100 * (2 * last + 1) * distance}svh)`;
}
