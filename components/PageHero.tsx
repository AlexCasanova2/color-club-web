import type { ReactNode } from "react";
import { HeroTrebol } from "./HeroTrebol";

export function PageHero({
  kicker,
  title,
  children,
  tone = "lavender",
}: {
  kicker: string;
  title: string;
  children: ReactNode;
  tone?: "lavender" | "yellow" | "green" | "blue" | "orange";
}) {
  return (
    <header className={`page-hero page-hero--${tone}`}>
      <div className="page-hero__ink">
        <div className="shell page-hero__grid">
          <HeroTrebol />
          <p className="kicker">{kicker}</p>
          <h1>{title}</h1>
          <div className="page-hero__copy">{children}</div>
        </div>
      </div>
      <svg className="page-hero__wave" aria-hidden="true" viewBox="0 0 100 30" preserveAspectRatio="none">
        <path d="M0 0 H100 V10 C88 24 74 4 58 16 C44 27 26 6 12 18 C7 22 3 20 0 16 Z" />
      </svg>
    </header>
  );
}
