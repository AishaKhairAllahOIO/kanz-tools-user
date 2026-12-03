import type { ReactNode } from "react";
import { AlertIcon, BoxIcon } from "./icons";

interface StatePanelProps {
  variant: "empty" | "error";
  title: string;
  description?: string;
  icon?: ReactNode;
  /** Buttons / links rendered under the text. */
  actions?: ReactNode;
}

/** Empty and error states share one calm, centred panel. */
export function StatePanel({ variant, title, description, icon, actions }: StatePanelProps) {
  return (
    <section className={`kt-state kt-state--${variant}`} role={variant === "error" ? "alert" : undefined}>
      <span className="kt-state__icon">{icon ?? (variant === "error" ? <AlertIcon /> : <BoxIcon />)}</span>
      <h2 className="kt-state__title">{title}</h2>
      {description && <p className="kt-state__text">{description}</p>}
      {actions && <div className="kt-state__actions">{actions}</div>}
    </section>
  );
}
