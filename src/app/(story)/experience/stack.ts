import {
  siTypescript,
  siJavascript,
  siRust,
  siGo,
  siSwift,
  siReact,
  siNextdotjs,
  siElectron,
  siTailwindcss,
  siOpencode,
  siNodedotjs,
  siBun,
  siWebrtc,
  siFfmpeg,
  siModelcontextprotocol,
  siPostgresql,
  siSqlite,
  siRedis,
  siDrizzle,
  siGit,
  siDocker,
  siKubernetes,
  siVercel,
  siLinux,
} from "simple-icons";

// A browser database has no vendor mark.
const indexedDB = {
  title: "IndexedDB",
  path: "M2 5C2 0 22 0 22 5S2 10 2 5ZM2 8C6 11.4 18 11.4 22 8V13C18 16.8 6 16.8 2 13ZM2 15C6 18.5 18 18.5 22 15V20C18 24 6 24 2 20Z",
};

export const stack = [
  {
    label: "Languages",
    tools: [siTypescript, siJavascript, siRust, siGo, siSwift],
  },
  {
    label: "Interfaces",
    tools: [
      siReact,
      siNextdotjs,
      siElectron,
      siTailwindcss,
      { ...siOpencode, title: "Rune" },
    ],
  },
  {
    label: "Backend & I/O",
    tools: [
      siNodedotjs,
      siBun,
      siWebrtc,
      siFfmpeg,
      { ...siModelcontextprotocol, title: "MCP" },
    ],
  },
  {
    label: "Data",
    tools: [
      siPostgresql,
      siSqlite,
      siRedis,
      { ...siDrizzle, title: "Drizzle ORM" },
      indexedDB,
    ],
  },
  {
    label: "Infrastructure",
    tools: [siGit, siDocker, siKubernetes, siVercel, siLinux],
  },
];
