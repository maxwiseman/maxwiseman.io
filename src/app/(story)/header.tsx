import { PageLink as Link } from "./page-wipe";
import { monogram } from "./mark";
import { ThemeSwitch } from "./theme-switch";
import s from "./story.module.css";

export function Arrow({
  direction = "out",
}: {
  direction?: "out" | "up" | "down";
}) {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="square"
      aria-hidden="true"
    >
      {direction === "out" ? (
        <path d="M4 16 16 4M5 4H16V15" />
      ) : (
        <path
          d="M10 2V18M3 11L10 18L17 11"
          transform={direction === "up" ? "rotate(180 10 10)" : undefined}
        />
      )}
    </svg>
  );
}
export function Header({ home }: { home?: () => void }) {
  return (
    <header className={s.header}>
      <Link
        href="/"
        onClick={
          home
            ? (event) => {
                event.preventDefault();
                home();
              }
            : undefined
        }
        className={s.logo}
        data-logo=""
        aria-label="Max Wiseman home"
      >
        <svg
          width="60"
          height="24"
          viewBox="0 0 15 6"
          fill="currentColor"
          aria-hidden="true"
        >
          <path d={monogram} />
        </svg>
      </Link>
      <nav aria-label="Main">
        <Link href="/projects">Projects</Link>
        <Link href="/experience">Experience</Link>
        <Link href="/resume" prefetch={false}>
          Résumé
        </Link>
        <ThemeSwitch />
      </nav>
    </header>
  );
}
