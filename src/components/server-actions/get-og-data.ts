"use server";
import scraperLite from "open-graph-scraper-lite";
type OpenGraphScraperOptions = Parameters<typeof scraperLite>[0];

export async function getOgData(
  options: OpenGraphScraperOptions & { url: string },
) {
  const page = await fetch(options.url).then((res) => res.text());
  const data = await scraperLite({ html: page, ...options });
  return data;
}
