"use client";

import {
  memo,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
} from "react";
import { type Activity, activityLevels } from "./activity";
import { onLife } from "../extras/signals";
import type { grow, News } from "./life";
import s from "./experience.module.css";

const dateLabel = new Intl.DateTimeFormat("en-US", {
  timeZone: "UTC",
  month: "short",
  day: "numeric",
  year: "numeric",
});
const month = new Intl.DateTimeFormat("en-US", {
  timeZone: "UTC",
  month: "short",
});
const count = new Intl.NumberFormat("en-US");
const compact = new Intl.NumberFormat("en-US", {
  notation: "compact",
  maximumFractionDigits: 2,
});
const weekdays = ["", "Mon", "", "Wed", "", "Fri", ""];

function details(day: Activity) {
  return [
    dateLabel.format(new Date(day.date)),
    count.format(day.contributions) +
      (day.contributions === 1 ? " contribution" : " contributions"),
    day.tokens === null
      ? "Tokens unavailable"
      : count.format(day.tokens) + " tokens",
  ];
}

function move(
  event: KeyboardEvent<HTMLButtonElement>,
  index: number,
  last: number,
) {
  const positions: Record<string, number> = {
    ArrowLeft: index - 7,
    ArrowRight: index + 7,
    ArrowUp: index - 1,
    ArrowDown: index + 1,
    Home: 0,
    End: last,
  };
  const target = positions[event.key];
  if (target === undefined) return;
  event.preventDefault();
  const next = Math.min(last, Math.max(0, target));
  event.currentTarget
    .closest('[role="group"]')
    ?.querySelector<HTMLButtonElement>(`[data-day="${next}"]`)
    ?.focus();
}

type WeekProps = {
  days: Activity[];
  levels: number[];
  first: number;
  cursor: number;
  active: number | null;
  inspect: (index: number) => void;
  select: (index: number) => void;
};

// Moving across the calendar only updates the weeks losing or gaining focus.
const Week = memo(function Week({
  days,
  levels,
  first,
  cursor,
  active,
  inspect,
  select,
}: WeekProps) {
  const date = new Date(days[Math.max(0, first)]!.date);
  // Leave space for the next month if the first week starts late in a month.
  const showMonth =
    first <= 0
      ? date.getUTCMonth() === new Date(days[first + 14]!.date).getUTCMonth()
      : date.getUTCDate() <= 7;
  return (
    <>
      <div className={s.month} aria-hidden>
        {showMonth && month.format(date)}
      </div>
      {weekdays.map((_, row) => {
        const index = first + row;
        const day = days[index];
        if (!day) return <span key={row} />;
        const values = details(day);
        return (
          <button
            key={day.date}
            type="button"
            data-day={index}
            tabIndex={index === cursor ? 0 : -1}
            aria-label={values.join(", ")}
            data-active={active === index || undefined}
            onPointerEnter={(event) => {
              if (event.pointerType === "mouse") inspect(index);
            }}
            onFocus={() => {
              select(index);
              inspect(index);
            }}
            onClick={(event) => {
              event.currentTarget.focus({ preventScroll: true });
              inspect(index);
            }}
            onKeyDown={(event) => move(event, index, days.length - 1)}
          >
            <span
              className={s.square}
              style={{ opacity: 0.09 + 0.91 * levels[index]! }}
            />
            {active === index && (
              <span className={s.tooltip} aria-hidden>
                <strong>{values[0]}</strong>
                <span>{values[1]}</span>
                <span>{values[2]}</span>
              </span>
            )}
          </button>
        );
      })}
    </>
  );
});

export function Calendar({ days }: { days: Activity[] }) {
  const [active, setActive] = useState<number | null>(null);
  const [cursor, setCursor] = useState(days.length - 1);
  // A few very high-usage days can wash out the rest of the year. Apply
  // contrast only after combining the two equally weighted signals.
  const levels = useMemo(() => activityLevels(days).map(Math.sqrt), [days]);
  const offset = new Date(days[0]!.date).getUTCDay();
  // The darkest square in the legend is a button, for anyone who tries it.
  const chart = useRef<HTMLDivElement>(null);
  const game = useRef<ReturnType<typeof grow> | "starting">(undefined);
  const [news, setNews] = useState<News>();
  const play = useCallback(async () => {
    if (game.current) {
      if (game.current !== "starting") game.current.stop();
      return;
    }
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    game.current = "starting";
    const { grow } = await import("./life");
    if (!chart.current) return;
    setActive(null);
    setNews({ generation: 0, alive: 0 });
    game.current = grow(chart.current, levels, setNews, () => {
      game.current = undefined;
      setNews(undefined);
    });
  }, [levels]);
  useEffect(() => {
    const quit = onLife(() => void play());
    return () => {
      quit();
      if (game.current && game.current !== "starting") game.current.finish();
    };
  }, [play]);
  const usage = useMemo(() => {
    const known = days.filter((day) => day.tokens !== null);
    const last = known.at(-1);
    if (!last) return "Token data unavailable";
    const total = known.reduce((sum, day) => sum + (day.tokens ?? 0), 0);
    return (
      compact.format(total) +
      " tokens through " +
      dateLabel.format(new Date(last.date))
    );
  }, [days]);
  // Two halves share one chronological focus order. On narrow screens
  // the second half drops below the first with its own weekday labels.
  return (
    <div
      ref={chart}
      className={s.calendar}
      data-alive={news && ""}
      role="group"
      aria-label="Daily GitHub contributions and AI tokens. Use arrow keys to explore dates."
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setActive(null);
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape") setActive(null);
      }}
    >
      <div
        className={s.year}
        onPointerLeave={(event) => {
          if (event.pointerType === "mouse") setActive(null);
        }}
      >
        {[0, 26].map((start, part) => {
          const weeks = part === 0 ? 26 : 27;
          return (
            <div
              key={start}
              className={s.half}
              style={{ gridTemplateColumns: `repeat(${weeks},1fr)` }}
            >
              <div className={s.weekdays} aria-hidden>
                {weekdays.map((label, i) => (
                  <span key={i}>{label}</span>
                ))}
              </div>
              {Array.from({ length: weeks }, (_, column) => {
                const first = (start + column) * 7 - offset;
                const inWeek = (i: number | null) =>
                  i !== null && i >= first && i < first + 7;
                return (
                  <div
                    className={s.week}
                    key={first}
                    style={
                      {
                        "--anchor": (column / (weeks - 1)) * 100 + "%",
                      } as CSSProperties
                    }
                  >
                    <Week
                      days={days}
                      first={first}
                      levels={levels}
                      active={inWeek(active) ? active : null}
                      cursor={inWeek(cursor) ? cursor : -1}
                      inspect={setActive}
                      select={setCursor}
                    />
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>
      <div className={s.readout}>
        <div className={s.values}>
          <span>
            {news
              ? "Generation " + count.format(news.generation)
              : "50% GitHub"}
          </span>
          <span>
            {news ? count.format(news.alive) + " alive" : "50% AI tokens"}
          </span>
        </div>
        <span>{news ? "Conway’s Game of Life" : usage}</span>
        <div className={s.scale}>
          <span aria-hidden>Less</span>
          {[0.09, 0.32, 0.55, 0.78].map((opacity) => (
            <i key={opacity} style={{ opacity }} aria-hidden />
          ))}
          <button
            type="button"
            aria-label={
              news ? "End the Game of Life" : "Start Conway’s Game of Life"
            }
            onClick={() => void play()}
          >
            <i />
          </button>
          <span aria-hidden>More</span>
        </div>
      </div>
    </div>
  );
}
