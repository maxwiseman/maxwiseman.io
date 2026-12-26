// Small announcements between parts of the page that don’t know each other.
function signal(name: string) {
  const event = "lattice-" + name;
  return [
    () => window.dispatchEvent(new Event(event)),
    (listener: () => void) => {
      window.addEventListener(event, listener);
      return () => window.removeEventListener(event, listener);
    },
  ] as const;
}
export const [startLife, onLife] = signal("life");
