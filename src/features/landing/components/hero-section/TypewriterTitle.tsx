import { useEffect, useState } from "react";

import { TYPE_SPEED_MS, TYPE_START_DELAY_MS } from "./typing";

const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function TypewriterTitle({ id, lines }: { id: string; lines: readonly string[] }) {
  const total = lines.reduce((sum, line) => sum + line.length, 0);
  const [count, setCount] = useState(() => (prefersReducedMotion() ? total : 0));

  useEffect(() => {
    if (count >= total) return;
    const timer = window.setTimeout(() => setCount((value) => value + 1), count === 0 ? TYPE_START_DELAY_MS : TYPE_SPEED_MS);
    return () => window.clearTimeout(timer);
  }, [count, total]);

  const finished = count >= total;
  const offsets = lines.map((_, i) => lines.slice(0, i).reduce((sum, l) => sum + l.length, 0));

  return (
    <h1 id={id} className="kt-hero__title" aria-label={lines.join(" ")}>
      {lines.map((line, index) => {
        const offset = offsets[index];
        const typed = Math.min(Math.max(count - offset, 0), line.length);
        const isLast = index === lines.length - 1;
        const hasCaret = finished ? isLast : count >= offset && typed < line.length;
        return (
          <span key={line} className="kt-hero__title-line" dir="auto" aria-hidden="true">
            <span>{line.slice(0, typed)}</span>
            <span className={`kt-hero__title-rest${hasCaret ? " kt-hero__caret" : ""}${finished ? " is-done" : ""}`}>{line.slice(typed)}</span>
          </span>
        );
      })}
    </h1>
  );
}
