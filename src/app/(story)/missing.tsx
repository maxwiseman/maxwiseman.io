"use client";
import { useEffect, useRef, useState } from "react";
import { Arrow, Header } from "./header";
import { PageLink as Link } from "./page-wipe";
import s from "./story.module.css";

// Every page ships with this one in case it’s needed, so the model waits
// until someone is really lost.
export function Missing() {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [interactive, setInteractive] = useState(false);
  useEffect(() => {
    let left = false,
      stop: (() => void) | undefined;
    void import("./lattice/abduction").then(
      ({ abduct }) => {
        if (!left)
          stop = abduct(root.current!, canvas.current!, setInteractive).destroy;
      },
      () => undefined,
    );
    return () => {
      left = true;
      stop?.();
    };
  }, []);
  return (
    <div ref={root}>
      <div className={s.page}>
        <Header />
        <main className={s.stage}>
          <section className={s.copy}>
            <h1>This page is gone</h1>
            <p>
              It may have moved, or it may never have been here. There’s also
              the other possibility.
            </p>
            <div className={s.contact}>
              <Link href="/">
                Home <Arrow />
              </Link>
              <Link href="/projects">
                Projects <Arrow />
              </Link>
            </div>
          </section>
          <button
            className={s.figure}
            data-figure=""
            data-toy={interactive ? "" : undefined}
            disabled={!interactive}
            aria-label="Take the middle number, or put one back"
            aria-describedby="missing-subject"
          >
            <canvas ref={canvas} aria-hidden />
            <span id="missing-subject" hidden>
              A flying saucer hovering over the number 404
            </span>
          </button>
        </main>
      </div>
    </div>
  );
}
