import type { ReactNode } from "react";
import { AlertIcon, BoxIcon } from "./icons";

interface StatePanelProps {
  variant: "empty" | "error";
  title: string;
  description?: string;
  icon?: ReactNode;
  actions?: ReactNode;
  /** Heading level of the title. Use 1 when the panel is the only heading on the page (e.g. a not-found / load-failed page). */
  level?: 1 | 2;
}

export function StatePanel({ variant, title, description, icon, actions, level = 2 }: StatePanelProps) {
  const Heading = level === 1 ? "h1" : "h2";
  return (
    <section className={`kt-state kt-state--${variant}`} role={variant === "error" ? "alert" : undefined}>
      <span className="kt-state__icon">{icon ?? (variant === "error" ? <AlertIcon /> : <BoxIcon />)}</span>
      <Heading className="kt-state__title">{title}</Heading>
      {description && <p className="kt-state__text">{description}</p>}
      {actions && <div className="kt-state__actions">{actions}</div>}
    </section>
  );
}
