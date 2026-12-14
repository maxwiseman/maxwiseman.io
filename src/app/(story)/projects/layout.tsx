import type { ReactNode } from "react";
import { Header } from "../header";
import { StageProvider } from "./stage";
import s from "./projects.module.css";
export default function ProjectsLayout({ children }: { children: ReactNode }) {
  return (
    <div className={s.sheet}>
      <Header />
      <StageProvider>{children}</StageProvider>
    </div>
  );
}
