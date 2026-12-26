"use client";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { commands, type Commands } from "./extras/commands";
import { occasionNamed } from "./holidays/calendar";
import { currentHoliday } from "./holidays/today";
import type { mount } from "./lattice/playback";

export type StorySession = {
  controller: ReturnType<typeof mount>;
  stage: string;
  interactive: boolean;
};
const Session = createContext<
  ((value: StorySession | undefined) => void) | null
>(null);
const Panel = dynamic(() => import("./tuning"), { ssr: false });

declare global {
  interface Window {
    mw?: Commands;
  }
}

const signature = [
  "####      ####  ####      ####",
  "######  ######  ####      ####",
  "##############  ####  ##  ####",
  "####  ##  ####  ##############",
  "####      ####  ######  ######",
  "####      ####  ####      ####",
].join("\n");
let greeted = false;

export function useStoryDebug(
  controller: StorySession["controller"] | undefined,
  stage: string,
  interactive: boolean,
) {
  const register = useContext(Session);
  useEffect(() => {
    if (!register || !controller) return;
    register({ controller, stage, interactive });
    return () => register(undefined);
  }, [register, controller, stage, interactive]);
}

export function DebugHost({
  children,
  debugByDefault,
}: {
  children: ReactNode;
  debugByDefault: boolean;
}) {
  const [story, setStory] = useState<StorySession>();
  // A production visit always starts locked, even if another visit saved
  // the panel position or tuning values. Closing it keeps the toggle handy.
  const [open, setOpen] = useState<boolean>();
  const enabled = debugByDefault || open !== undefined;
  const router = useRouter();
  const stage = useRef<StorySession>(undefined);
  useEffect(() => {
    stage.current = story;
  }, [story]);

  useEffect(() => {
    const tools = commands(
      () => stage.current,
      () => setOpen(true),
      router.push,
    );
    window.mw = tools;
    if (!greeted) {
      const holiday = currentHoliday();
      console.info(
        "%c" +
          signature +
          "%c\n\n" +
          (holiday ? occasionNamed(holiday).greeting + "\n" : "") +
          "Hey, I’m Max. Want to see behind the scenes?\nRun %cmw.debug()%c to play with the models and animations, or %cmw.help()%c for more.",
        "font: bold 11px/1 monospace",
        "",
        "font-weight: bold",
        "",
        "font-weight: bold",
        "",
      );
      greeted = true;
    }
    return () => {
      if (window.mw === tools) delete window.mw;
    };
  }, [router]);

  return (
    <Session.Provider value={setStory}>
      {children}
      {enabled && <Panel story={story} open={open} setOpen={setOpen} />}
    </Session.Provider>
  );
}
