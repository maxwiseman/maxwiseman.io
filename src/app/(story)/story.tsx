"use client";

import { useEffect, useRef, useState } from "react";
import { Birthday } from "./birthday";
import { Countdown } from "./countdown";
import { useStoryDebug } from "./debug-host";
import { PageLink as Link } from "./page-wipe";
import { Header, Arrow } from "./header";
import type { Occasion } from "./holidays/calendar";
import type { Guest } from "./holidays/models/cast";
import {
  currentHoliday,
  currentLook,
  lendStage,
  useHoliday,
  useLook,
  type Look,
} from "./holidays/today";
import { defaults, trackHeight } from "./lattice/settings";
import { mount } from "./lattice/playback";
import { scenes } from "./lattice/scenes";
import type { Lesson } from "./lattice/toys";
import { Score } from "./score";
import s from "./story.module.css";

const chapters = [
  ["Introduction", "Max Wiseman in an aviation headset"],
  ["Today", "A microchip with the MW monogram on its lid"],
  ["Second grade", "A laptop displaying a pixel mountain landscape"],
  ["Sixth grade", "A PC tower with its side panel removed"],
  ["Eighth grade", "An HTML tag and cursor in a browser window"],
  ["High school", "Flashcards and study apps in a stack of windows"],
  ["College", "A rocket on its stand and a telemetry monitor"],
] as const;
const actions = [
  "Start the story",
  "Separate and reassemble the chip layers",
  "Close and reopen the laptop",
  "Take the PC apart and rebuild it",
  "Run the web game",
  "Flip the flashcard",
  "Launch the rocket",
] as const;
// Models learn to play once the page is up. Until then a click turns the page.
const learn = () =>
  import("./lattice/toys").then(
    ({ lessons }) => lessons,
    () => undefined,
  );
const last = chapters.length - 1;

// Holiday models are only downloaded on a holiday. If that fails, the
// portrait opens the story as usual.
const greet = (id: Occasion | null, look: Look): Promise<Guest | undefined> =>
  id
    ? import("./holidays/models/cast").then(
        ({ guest }) => guest(id, look),
        () => undefined,
      )
    : Promise.resolve(undefined);
const twoDigits = (n: number) => String(n).padStart(2, "0");

function Writing({ index, percent }: { index: number; percent: number }) {
  switch (index) {
    case 0:
      return (
        <>
          <h1>Max Wiseman</h1>
          <p className={s.lead}>
            Computer Engineering Student
            <br />
            <span>University of Tennessee, Knoxville</span>
          </p>
          <Birthday />
          <Score />
          <div className={s.contact}>
            <a href="https://github.com/maxwiseman">
              GitHub <Arrow />
            </a>
            <a href="mailto:max@maxwiseman.io">
              Email <Arrow />
            </a>
          </div>
        </>
      );
    case 1:
      return (
        <>
          <h2>What I build</h2>
          <p>
            I build live displays for{" "}
            <Link href="/projects/ascent">Ascent</Link> with TypeScript, React,
            and Electron. For{" "}
            <Link href="/projects/glass-operator">GLASS Operator</Link>, I wrote
            a 500 Hz simulator in Rust.
          </p>
          <p>
            I built the sync engine for{" "}
            <Link href="/projects/canvas-v5">Canvas V5</Link> with IndexedDB and
            PostgreSQL. At Aminara Technologies, I worked on keeping chats in
            sync across devices.
          </p>
          <div className={s.contact}>
            <Link href="/projects">
              Projects <Arrow />
            </Link>
            <Link href="/resume">
              Résumé <Arrow />
            </Link>
          </div>
        </>
      );
    case 2:
      return (
        <>
          <h2>My first laptop</h2>
          <p>
            I got a hand-me-down laptop in second grade and started tinkering
            with mods for the games I played.
          </p>
          <p>
            That year, I watched Apple introduce iOS&nbsp;10. I’ve watched every
            WWDC since. That’s {percent}% of my life.
          </p>
        </>
      );
    case 3:
      return (
        <>
          <h2>$200 in parts</h2>
          <p>
            I ordered the cheapest parts I could find on Amazon and built my
            first PC for $200.
          </p>
          <p>
            I installed Linux and turned it into a NAS. It went on to host
            Minecraft servers, websites, and open-source apps for my homelab.
          </p>
        </>
      );
    case 4:
      return (
        <>
          <h2>Bored in class</h2>
          <p>
            I’d always figured making a website was hard. One day in class, I
            got bored enough to give HTML a shot. It was easier than I thought.
          </p>
          <p>
            I spent the rest of eighth grade building{" "}
            <a href="https://github.com/maxwiseman/games">little web games</a>{" "}
            and tools. Then I started learning React.
          </p>
        </>
      );
    case 5:
      return (
        <>
          <h2>My first users</h2>
          <p>
            I started building React apps for myself, then for my friends and
            even my teachers. I made a schedule finder and a{" "}
            <a href="https://github.com/maxwiseman/scibo-practice">
              Science Bowl game
            </a>{" "}
            for practice.
          </p>
          <p>
            I created 70 GitHub repos in high school. At least three were for
            flashcards.
          </p>
        </>
      );
    case 6:
      return (
        <>
          <h2>Rocket software</h2>
          <p>
            At UT Knoxville, I write software for the Student Space Technology
            Association. I work on the live telemetry and camera feeds in
            Ascent, our rocket test console.
          </p>
          <p>
            With GLASS Operator, we can replay data from past tests so operators
            can practice.
          </p>
          <Countdown />
          <Link href="/projects" className={s.projects}>
            See projects <Arrow />
          </Link>
        </>
      );
  }
}

export function Story({ percent }: { percent: number }) {
  const [index, setIndex] = useState(0);
  const [interactive, setInteractive] = useState(false);
  const track = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [controller, setController] = useState<ReturnType<typeof mount>>();
  const [guest, setGuest] = useState<Guest>();
  const [lessons, setLessons] = useState<Lesson[]>();
  useEffect(() => {
    let current: ReturnType<typeof mount> | undefined,
      takeBack: (() => void) | undefined,
      left = false;
    function begin(first?: Guest) {
      if (left) return;
      current = mount(
        track.current!,
        canvas.current!,
        scenes,
        setIndex,
        setInteractive,
        { ...defaults },
        first?.scene,
      );
      setGuest(first);
      setController(current);
      takeBack = lendStage(current.invite);
      void learn().then((learned) => {
        if (left || !learned) return;
        current?.teach(learned);
        setLessons(learned);
      });
    }
    const today = currentHoliday();
    if (today) void greet(today, currentLook()).then(begin);
    else begin();
    return () => {
      left = true;
      takeBack?.();
      current?.destroy();
    };
  }, []);
  const holiday = useHoliday();
  const look = useLook();
  useEffect(() => {
    if (!controller) return;
    let stale = false;
    void greet(holiday, look).then((next) => {
      if (stale) return;
      setGuest(next);
      controller.dress(next?.scene);
    });
    return () => {
      stale = true;
    };
  }, [controller, holiday, look]);
  function jump(target: number) {
    controller?.jump(target);
  }
  function activate() {
    // The player handles clicks on a toy.
    if (!toy) jump((index + 1) % chapters.length);
  }
  const [stage, subject] = chapters[index]!;
  const opening = index === 0 ? guest : undefined;
  const trick = index === 0 ? opening?.action : lessons && actions[index];
  const toy = (interactive && trick) || undefined;
  useStoryDebug(controller, stage, interactive);
  return (
    <div
      ref={track}
      className={s.track}
      style={{ height: trackHeight(last, defaults.distance) }}
    >
      <div className={s.page}>
        <Header home={() => jump(0)} />
        <main className={s.stage}>
          <section className={s.copy} aria-live="polite" aria-atomic="true">
            {chapters.map(([name], i) => (
              <div key={name} hidden={i !== index}>
                {i > 0 && <div className={s.stageName}>{name}</div>}
                <Writing index={i} percent={percent} />
              </div>
            ))}
          </section>
          <button
            className={s.figure}
            data-figure=""
            data-toy={toy && !lessons?.[index]?.fixed ? "" : undefined}
            aria-label={toy ?? (index ? "Next chapter" : actions[0])}
            aria-describedby="model-subject"
            onClick={activate}
          >
            <canvas ref={canvas} aria-hidden />
            <span id="model-subject" hidden>
              {opening?.subject ?? subject}
            </span>
          </button>
        </main>
        <div className={s.controls}>
          <button
            className={s.advance}
            onClick={() => jump(index === last ? 0 : index + 1)}
          >
            <Arrow direction={index === last ? "up" : "down"} />
            {index === 0 ? (
              <span>
                Scroll<span className={s.wide}> for more</span>
              </span>
            ) : index === 1 ? (
              <span className={s.timeline}>How I got here</span>
            ) : index === last ? (
              <span>
                <span className={s.wide}>Back to </span>top
              </span>
            ) : (
              "Next"
            )}
          </button>
          <nav aria-label="Chapters">
            {chapters.map(([name], i) => (
              <button
                key={name}
                aria-label={name}
                aria-current={i === index ? "step" : undefined}
                onClick={() => jump(i)}
              >
                <span />
                <small>{name}</small>
              </button>
            ))}
          </nav>
          <span className={s.counter}>
            {twoDigits(index + 1)} / {twoDigits(last + 1)}
          </span>
        </div>
      </div>
    </div>
  );
}
