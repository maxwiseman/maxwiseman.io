"use client";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { pickUp, useFoundEggs } from "./eggs";
import { eggs, type Art } from "./sprites";
import { surprise } from "./today";
import s from "./party.module.css";

// One nest for each egg, measured down the full length of its page.
const nests = [
  { path: "/", top: "31%", side: "right" },
  { path: "/projects", top: "57%", side: "left" },
  { path: "/projects/ascent", top: "64%", side: "right" },
  { path: "/experience", top: "76%", side: "left" },
  { path: "/resume", top: "86%", side: "right" },
  // The last one only comes out after dark.
  { path: "/", top: "61.5%", side: "left", night: true },
] as const;

function outline(art: Art) {
  return art
    .flatMap((row, y) =>
      [...row].map((ink, x) => {
        if (ink === ".") return "";
        const side = Number(ink) / 10;
        const inset = (1 - side) / 2;
        return `M${x + inset} ${y + inset}h${side}v${side}h-${side}Z`;
      }),
    )
    .join("");
}

export function EggHunt() {
  const path = usePathname();
  const found = useFoundEggs();
  const [note, setNote] = useState<{ id: number; count: number }>();
  useEffect(() => {
    if (!note) return;
    const id = setTimeout(() => setNote(undefined), 3200);
    return () => clearTimeout(id);
  }, [note]);
  const nest = note && nests[note.id];
  return (
    <div className={s.field}>
      {nests.map(
        (spot, id) =>
          spot.path === path &&
          !found.includes(id) && (
            <button
              key={id}
              type="button"
              className={`${s.nest} ${"night" in spot ? s.night : ""}`}
              data-side={spot.side}
              style={{ top: spot.top }}
              aria-label="Pick up the painted egg"
              onClick={() => {
                const count = pickUp(id);
                setNote({ id, count });
                if (count === eggs.length) surprise();
              }}
            >
              <svg viewBox="0 0 11 14" fill="currentColor" aria-hidden="true">
                <path d={outline(eggs[id]!)} />
              </svg>
            </button>
          ),
      )}
      <div role="status">
        {nest && nest.path === path && (
          <span
            className={s.count}
            data-side={nest.side}
            style={{ top: nest.top }}
          >
            {note.count === eggs.length
              ? "You found all six!"
              : `${note.count} of ${eggs.length} eggs`}
          </span>
        )}
      </div>
    </div>
  );
}
