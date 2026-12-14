import { resumePage, metadataFor, StructuredData } from "../search";
import { GeistSans } from "geist/font/sans";
import type { ReactNode } from "react";
import { Arrow, Header } from "../header";
import { PageLink } from "../page-wipe";
import cv from "./content.json";
import s from "./resume.module.css";

export const metadata = metadataFor(resumePage);

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className={s.section}>
      <h2>{title}</h2>
      {children}
    </section>
  );
}

type Point = string | { text: string; label: string; href: string };

function Point({ point }: { point: Point }) {
  if (typeof point === "string") return point;
  const index = point.text.indexOf(point.label);
  if (index < 0) return point.text;
  return (
    <>
      {point.text.slice(0, index)}
      <PageLink href={point.href}>{point.label}</PageLink>
      {point.text.slice(index + point.label.length)}
    </>
  );
}

type Entry = {
  title: string;
  date?: string;
  role?: string;
  description?: string;
  href?: string;
  bullets?: Point[];
};

function Entry({ entry, accent }: { entry: Entry; accent?: boolean }) {
  return (
    <div className={s.entry}>
      {accent && <span aria-hidden="true" className={s.ribbon} />}
      <div className={s.position}>
        <h3>
          {entry.href ? (
            <PageLink href={entry.href}>
              {entry.title} <Arrow />
            </PageLink>
          ) : (
            entry.title
          )}
          {entry.role && <span className={s.role}>{entry.role}</span>}
        </h3>
        {entry.date && <span className={s.date}>{entry.date}</span>}
      </div>
      {entry.description && (
        <p className={s.description}>{entry.description}</p>
      )}
      {entry.bullets && (
        <ul className={s.bullets}>
          {entry.bullets.map((point) => (
            <li key={typeof point === "string" ? point : point.href}>
              <Point point={point} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function Resume() {
  return (
    <main className={`${s.resume} ${GeistSans.variable}`}>
      <StructuredData page={resumePage} />
      <Header />
      <article className={s.document}>
        <div className={s.masthead}>
          <h1>{cv.name}</h1>
          <address>
            {cv.contact.map(({ text, href }) => (
              <a key={href} href={href}>
                {text}
              </a>
            ))}
          </address>
          <a
            className={s.download}
            href="/max-wiseman-resume.pdf"
            download="Max-Wiseman-Resume.pdf"
          >
            Download PDF <Arrow direction="down" />
          </a>
        </div>
        <Section title="Education">
          <Entry entry={cv.education} />
        </Section>
        <Section title="Involvement">
          <Entry entry={cv.involvement} />
        </Section>
        <Section title="Professional Experience">
          <Entry entry={cv.experience} />
        </Section>
        <Section title="Projects">
          {cv.projects.map((entry) => (
            <Entry
              key={entry.title}
              entry={entry}
              accent={entry.href === "/projects/quotes-v2"}
            />
          ))}
        </Section>
        <Section title="Key Skills">
          <dl className={s.skills}>
            {cv.skills.map(({ label, description }) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{description}</dd>
              </div>
            ))}
          </dl>
        </Section>
      </article>
    </main>
  );
}
