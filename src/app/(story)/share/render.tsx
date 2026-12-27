import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import type { Camera, Mesh } from "../lattice/mesh";
import { laptopScene, towerScene } from "../lattice/scenes";
import { sample } from "../lattice/sample";
import { models, type ProjectSlug } from "../projects/models";
import { cardSize } from "../search";
import { monogram } from "../mark";
import { paper } from "./resume";
import { layers } from "../experience/layers";

const ink = "#141414";
const regular = readFile(
  join(process.cwd(), "src/app/(story)/share/fonts/plex-regular.ttf"),
);
const semibold = readFile(
  join(process.cwd(), "src/app/(story)/share/fonts/plex-semibold.ttf"),
);

// The long page descriptions accompany the card in search results. Use
// shorter captions on the card itself so they stay legible in a message.
const captions: Record<ProjectSlug, string> = {
  "canvas-v5": "A faster way to get around Canvas",
  ascent: "A console for rocket tests",
  "glass-operator": "A simulator for our rocketry team",
  overture: "A news reader and publishing platform",
  "driving-simulator": "Reaction-time research at the UT Dementia Clinic",
  "science-bowl": "Practice questions for my quiz team",
  "quotes-v2": "Find a TV clip from a line of dialogue",
  cardstock: "Flashcards for the things I keep mixing up",
  folio: "A textbook I can interrupt",
  stage: "A slide you can run, rewind, and change",
  chalk: "From a lesson plan to a classroom experiment",
  "agent-canvas": "One Rust canvas for desktop, web, and an iOS prototype",
  "bl-minigame": "An arcade game about our team’s rocket",
  "multimodal-project": "An interactive essay on AI and human freedom",
  shortlist: "Seven companies and the problems they’re solving",
  "personhood-and-ai": "What would make a machine a person?",
  "zoo-project": "Comparing two animals at Zoo Knoxville",
  "shadcn-github": "A file browser for GitHub repositories",
  "multiplayer-ai-chat": "A shared chat room for studying with AI",
  "court-case-law": "Searching decisions of the International Court of Justice",
  "discussion-analyzer": "Exploring a class discussion in Canvas",
  "schedule-finder": "Finding friends in my classes",
  "cnc-share": "Sharing files for CNC projects",
  "aoc-24": "My first four days of puzzles in Rust",
  "ai-inbox": "An inbox for RSS feeds",
  "scholarly-v3": "Classes, assignments and flashcards",
  outfitter: "What should I wear in this weather?",
  "static-flashcards": "Studying one card at a time",
  "football-draft-spinner": "Spin the wheel to pick an NFL team",
  "serge-frontend": "A chat client for a self-hosted model",
  "component-library": "Reusable controls for the web",
  games: "The browser games I wrote in eighth grade",
};
const main = {
  home: {
    title: "Max Wiseman",
    caption: "Computer Engineering Student\nUniversity of Tennessee, Knoxville",
    model: laptopScene,
  },
  projects: {
    title: "Projects",
    caption: "From browser games to rocket test software",
    model: towerScene,
  },
  experience: {
    title: "Experience",
    caption: "My work, tools, and technologies",
    model: layers,
  },
  resume: {
    title: "Résumé",
    caption: "Computer engineering at the University of Tennessee, Knoxville",
    model: {
      build: paper,
      yaw: -0.43,
      pitch: 0.59,
      x: 500,
      y: 500,
      scale: 1.1,
    },
  },
};

// Use the same visible surfaces as the live models, cropped to their ink
// bounds. One vector path avoids thousands of React elements per card.
function illustration(model: Camera & { build: () => Mesh }) {
  const squares = sample(model.build(), model, 80);
  let x0 = 1,
    x1 = 0,
    y0 = 1,
    y1 = 0;
  for (const { x, y, size } of squares) {
    x0 = Math.min(x0, x - size / 2);
    x1 = Math.max(x1, x + size / 2);
    y0 = Math.min(y0, y - size / 2);
    y1 = Math.max(y1, y + size / 2);
  }
  const scale = Math.min(444 / (x1 - x0), 402 / (y1 - y0));
  const path = squares
    .map(({ x, y, size }) => {
      const left = 222 + (x - (x0 + x1 + size) / 2) * scale;
      const top = 202 + (y - (y0 + y1 + size) / 2) * scale;
      const side = (size * scale).toFixed(2);
      return `M${left.toFixed(2)} ${top.toFixed(2)}h${side}v${side}h-${side}Z`;
    })
    .join("");
  return (
    <svg width="444" height="404" viewBox="0 0 444 404">
      <path d={path} fill={ink} />
    </svg>
  );
}

function lines(text: string, limit: number) {
  if (text.includes("\n")) return text.split("\n");
  if (text.length <= limit) return [text];
  const spaces = Array.from(text.matchAll(/ /g), (m) => m.index);
  if (!spaces.length) return [text];
  const half = text.length / 2;
  const pos = spaces.reduce((best, x) =>
    Math.abs(x - half) < Math.abs(best - half) ? x : best,
  );
  return [text.slice(0, pos), text.slice(pos + 1)];
}

export async function renderCard(
  slug: keyof typeof main | ProjectSlug,
  projectTitle?: string,
) {
  const isMain =
    slug === "experience" ||
    slug === "home" ||
    slug === "projects" ||
    slug === "resume";
  const { title, caption, model } = isMain
    ? main[slug]
    : { title: projectTitle!, caption: captions[slug], model: models[slug] };
  const heading = lines(title, 13);
  const fontSize = Math.min(
    94,
    Math.floor(592 / (0.562 * Math.max(...heading.map((line) => line.length)))),
  );
  const subtitle = lines(caption, 34);
  const [normal, bold] = await Promise.all([regular, semibold]);
  return new ImageResponse(
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        width: "100%",
        height: "100%",
        background: "#fff",
        color: ink,
        padding: "46px 64px 42px",
        fontFamily: "Plex",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          paddingBottom: 24,
          borderBottom: "3px solid " + ink,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            fontWeight: 600,
            fontSize: 26,
            letterSpacing: "-0.5px",
          }}
        >
          <svg width="75" height="30" viewBox="0 0 15 6">
            <path d={monogram} fill={ink} />
          </svg>
          {slug !== "home" && (
            <span style={{ marginLeft: 26 }}>Max Wiseman</span>
          )}
        </div>
        <span style={{ fontSize: 25 }}>maxwiseman.io</span>
      </div>
      <div
        style={{
          display: "flex",
          flexGrow: 1,
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <div
          style={{
            display: "flex",
            width: 608,
            flexDirection: "column",
            paddingBottom: 8,
          }}
        >
          {heading.map((line) => (
            <div
              key={line}
              style={{
                fontSize,
                fontWeight: 600,
                letterSpacing: -0.055 * fontSize,
                lineHeight: 1.03,
              }}
            >
              {line}
            </div>
          ))}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              fontSize: 28,
              letterSpacing: -0.6,
              lineHeight: 1.38,
              marginTop: 26,
            }}
          >
            {subtitle.map((line) => (
              <div key={line}>{line}</div>
            ))}
          </div>
        </div>
        {illustration(model)}
      </div>
      <div style={{ display: "flex", alignItems: "center" }}>
        <svg width="982" height="4">
          <path
            d="M0 2H982"
            fill="none"
            stroke={ink}
            strokeWidth="4"
            strokeDasharray="13 8"
          />
        </svg>
        <svg
          width="52"
          height="35"
          viewBox="0 0 52 35"
          style={{ marginLeft: 38 }}
        >
          <path fill={ink} d="M0 28H7V35H0ZM16 23H28V35H16ZM37 20H52V35H37Z" />
        </svg>
      </div>
    </div>,
    {
      ...cardSize,
      fonts: [
        { name: "Plex", data: normal, weight: 400 },
        { name: "Plex", data: bold, weight: 600 },
      ],
    },
  );
}
