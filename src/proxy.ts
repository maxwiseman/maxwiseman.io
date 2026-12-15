import { NextResponse, type NextRequest } from "next/server";
import { markdownPath } from "./markdown-path";

export const config = {
  matcher: [
    "/",
    "/experience",
    "/resume",
    "/projects",
    "/projects/:slug([a-z0-9-]+)",
  ],
};

// Only an explicit Markdown preference opts in. HTML uses the most
// specific matching range, even when its weight is lower than a wildcard.
function prefersMarkdown(accept: string) {
  const ranges = accept.toLowerCase();
  if (!ranges.includes("text/markdown")) return false;
  const weights = new Map<string, number>();
  for (const item of ranges.split(",")) {
    const [type, ...params] = item.split(";").map((part) => part.trim());
    if (
      !type ||
      !["text/markdown", "text/html", "text/*", "*/*"].includes(type)
    )
      continue;
    const q = params.find((part) => /^q\s*=/.test(part));
    const weight = q === undefined ? 1 : Number(q.slice(q.indexOf("=") + 1));
    if (weight >= 0 && weight <= 1)
      weights.set(type, Math.max(weights.get(type) ?? 0, weight));
  }
  const markdown = weights.get("text/markdown") ?? 0;
  const html = weights.get("text/html");
  if (html !== undefined) return markdown > html;
  return (
    markdown > 0 &&
    markdown >= (weights.get("text/*") ?? weights.get("*/*") ?? 0)
  );
}

export function proxy(request: NextRequest) {
  if (request.method !== "GET" && request.method !== "HEAD")
    return NextResponse.next();

  if (prefersMarkdown(request.headers.get("accept") ?? "")) {
    const url = request.nextUrl.clone();
    url.pathname = markdownPath(url.pathname);
    return NextResponse.rewrite(url);
  }

  // Next replaces Vary when rendering HTML. Vercel appends Accept after
  // rendering (vercel.json). Standalone caches must revalidate instead.
  const response = NextResponse.next();
  if (!process.env.VERCEL)
    response.headers.set("Cache-Control", "public, max-age=0, must-revalidate");
  return response;
}
