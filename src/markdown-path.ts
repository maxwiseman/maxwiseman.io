// Keep the HTML alternate link and the negotiated response in sync.
export function markdownPath(path: string) {
  return path === "/" ? "/experience.md" : path + ".md";
}
