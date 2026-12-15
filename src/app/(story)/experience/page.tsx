import { Header } from "../header";
import { experiencePage, metadataFor, StructuredData } from "../search";
import { Calendar } from "./calendar";
import { getContributions } from "./github";
import tokenSnapshot from "./tokens.json";
import { stack } from "./stack";
import { Illustration } from "./illustration";
import s from "./experience.module.css";

export const metadata = metadataFor(experiencePage);
export const revalidate = 900;

// The ChatGPT export omits zero-usage days. Later dates are still unknown.
const tokenCounts: Record<string, number> = tokenSnapshot;
const tokensThrough = Object.keys(tokenCounts).sort().at(-1)!;

export default async function Experience() {
  const github = await getContributions().catch(() => {
    console.warn(
      "GitHub calendar unavailable. Check GitHub access and GITHUB_CONTRIBUTIONS_TOKEN.",
    );
    return null;
  });
  const days = github?.map((day) => ({
    ...day,
    tokens: day.date <= tokensThrough ? (tokenCounts[day.date] ?? 0) : null,
  }));
  const total = days?.reduce((sum, day) => sum + day.contributions, 0);

  return (
    <div className={s.sheet}>
      <Header />
      <main className={s.content}>
        <StructuredData page={experiencePage} />
        <div className={s.intro}>
          <h1>Experience</h1>
          <p>
            I’ve spent years building full-stack apps with React, Next.js, and
            TypeScript. I also like experimenting with new languages and
            frameworks, especially when they give me a different way to solve a
            familiar problem.
          </p>
          <Illustration />
        </div>
        <section>
          <h2 className={s.rule}>Tech stack</h2>
          <dl className={s.stack}>
            {stack.map(({ label, tools }, i) => (
              <div key={label} className={s.row}>
                <dt>
                  <span aria-hidden>0{i + 1}</span>
                  {label}
                </dt>
                {tools.map((tool) => (
                  <dd key={tool.title}>
                    <svg
                      viewBox="0 0 24 24"
                      aria-hidden="true"
                      fill="currentColor"
                    >
                      <path d={tool.path} />
                    </svg>
                    {tool.title}
                  </dd>
                ))}
              </div>
            ))}
          </dl>
        </section>
        <section data-nosnippet>
          <div className={s.title}>
            <h2 className={s.rule}>Activity</h2>
            <span>
              <a href="https://github.com/maxwiseman">
                {total === undefined
                  ? "View GitHub"
                  : total.toLocaleString("en-US") + " contributions"}{" "}
                ↗
              </a>
            </span>
          </div>
          {days && <Calendar days={days} />}
        </section>
      </main>
    </div>
  );
}
