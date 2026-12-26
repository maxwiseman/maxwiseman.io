import localFont from "next/font/local";
import type { ReactNode } from "react";
import { PageWipe } from "./page-wipe";
import { DebugHost } from "./debug-host";
import { Extras } from "./extras/extras";
import { Festivities } from "./holidays/festivities";
import { origin } from "./search";
import s from "./story.module.css";
export const metadata = {
  metadataBase: new URL(origin),
  authors: [{ name: "Max Wiseman", url: origin }],
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "16x16 32x32 48x48 64x64" },
      { url: "/mw.svg", type: "image/svg+xml", sizes: "any" },
    ],
    apple: [
      { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { "max-image-preview": "large" },
  },
  other: { "darkreader-lock": "true" },
};

const plex = localFont({
  src: [
    { path: "./fonts/ibm-plex-mono-latin-400-normal.woff2", weight: "400" },
    { path: "./fonts/ibm-plex-mono-latin-500-normal.woff2", weight: "500" },
    { path: "./fonts/ibm-plex-mono-latin-600-normal.woff2", weight: "600" },
  ],
  variable: "--font-plex-mono",
  fallback: ["monospace"],
  adjustFontFallback: false,
});
export default function StoryLayout({ children }: { children: ReactNode }) {
  // Vercel previews also run optimized builds. A build outside Vercel
  // defaults to hiding the controls unless it is the development server.
  const environment = process.env.VERCEL_ENV;
  const debugByDefault = environment
    ? environment === "preview" || environment === "development"
    : process.env.NODE_ENV === "development";
  return (
    <div className={`${plex.className} ${plex.variable} ${s.paper}`}>
      <PageWipe>
        <DebugHost debugByDefault={debugByDefault}>{children}</DebugHost>
        <Festivities />
        <Extras />
      </PageWipe>
    </div>
  );
}
