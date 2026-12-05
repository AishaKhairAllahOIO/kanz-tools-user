import type { ReactNode } from "react";

/** Each shape mirrors the real page it stands in for, so the layout does not jump when data arrives. */
export type SkeletonShape =
  | "cards"        // products / packages / favorites / category grids
  | "orders"       // orders list cards (thumb, lines, progress)
  | "notifications"// notification rows (icon + two lines)
  | "cart"         // cart lines + summary panel
  | "details"      // product / unit / package details (gallery + buy box)
  | "orderDetail"  // order details (header, items, payment side)
  | "addresses"    // address tiles
  | "tools"        // "my tools" cards with timeline
  | "profile"      // title, hero, tabs, rows
  | "editor"       // custom package editor
  | "block" | "row" | "detail"; // legacy names

interface PageSkeletonProps {
  label: string;
  count?: number;
  layout?: "grid" | "stack";
  shape?: SkeletonShape;
}

function Bone({ className = "", children }: { className?: string; children?: ReactNode }) {
  return <div className={`kt-skeleton ${className}`.trim()} aria-hidden="true">{children}</div>;
}

const times = (n: number) => Array.from({ length: n }, (_, i) => i);

function Wrap({ label, name, children }: { label: string; name: string; children: ReactNode }) {
  return <div className={`kt-skeleton-set kt-skeleton-set--${name}`} role="status" aria-label={label}>{children}</div>;
}

export function PageSkeleton({ label, count = 3, layout = "stack", shape = "block" }: PageSkeletonProps) {
  const kind: SkeletonShape = shape === "block" ? (layout === "grid" ? "cards" : "addresses") : shape === "row" ? "orders" : shape === "detail" ? "details" : shape;

  switch (kind) {
    case "cards":
      return (
        <Wrap label={label} name="cards">
          {times(count).map((i) => (
            <div className="sk-card" key={i} aria-hidden="true">
              <Bone className="sk-card__img" />
              <Bone className="sk-line sk-line--60" />
              <Bone className="sk-line sk-line--90" />
              <div className="sk-card__foot"><Bone className="sk-line sk-line--30" /><Bone className="sk-btn" /></div>
            </div>
          ))}
        </Wrap>
      );
    case "orders":
    case "tools":
      return (
        <Wrap label={label} name="orders">
          {times(count).map((i) => (
            <div className="sk-order" key={i} aria-hidden="true">
              <div className="sk-order__head">
                <Bone className="sk-thumb" />
                <div className="sk-order__text"><Bone className="sk-line sk-line--40" /><Bone className="sk-line sk-line--25" /></div>
                {kind === "orders" && <Bone className="sk-pill" />}
              </div>
              <div className="sk-steps">{times(4).map((s) => <Bone key={s} className="sk-step" />)}</div>
              {kind === "tools" && <Bone className="sk-note" />}
            </div>
          ))}
        </Wrap>
      );
    case "notifications":
      return (
        <Wrap label={label} name="notifications">
          {times(Math.max(count, 4)).map((i) => (
            <div className="sk-note-row" key={i} aria-hidden="true">
              <Bone className="sk-dot" />
              <div className="sk-note-row__text"><Bone className="sk-line sk-line--35" /><Bone className="sk-line sk-line--70" /></div>
              <Bone className="sk-line sk-line--10" />
            </div>
          ))}
        </Wrap>
      );
    case "cart":
      return (
        <Wrap label={label} name="cart">
          <div className="sk-cart__lines">
            {times(count).map((i) => (
              <div className="sk-cart-line" key={i} aria-hidden="true">
                <Bone className="sk-thumb sk-thumb--lg" />
                <div className="sk-cart-line__text"><Bone className="sk-line sk-line--45" /><Bone className="sk-line sk-line--30" /><Bone className="sk-line sk-line--20" /></div>
                <Bone className="sk-pill" />
              </div>
            ))}
          </div>
          <div className="sk-panel" aria-hidden="true">
            <Bone className="sk-line sk-line--40" />
            <Bone className="sk-line sk-line--90" />
            <Bone className="sk-line sk-line--90" />
            <Bone className="sk-line sk-line--60" />
            <Bone className="sk-btn sk-btn--full" />
          </div>
        </Wrap>
      );
    case "details":
      return (
        <Wrap label={label} name="details">
          <Bone className="sk-gallery" />
          <div className="sk-buybox" aria-hidden="true">
            <Bone className="sk-line sk-line--70 sk-line--lg" />
            <Bone className="sk-line sk-line--30" />
            <Bone className="sk-line sk-line--90" />
            <Bone className="sk-line sk-line--80" />
            <Bone className="sk-line sk-line--50 sk-line--lg" />
            <div className="sk-buybox__actions"><Bone className="sk-btn sk-btn--lg" /><Bone className="sk-btn sk-btn--lg" /></div>
          </div>
        </Wrap>
      );
    case "orderDetail":
      return (
        <Wrap label={label} name="order-detail">
          <div className="sk-order-detail__main">
            <div className="sk-panel" aria-hidden="true">
              <div className="sk-order__head"><Bone className="sk-line sk-line--35 sk-line--lg" /><Bone className="sk-pill" /></div>
              <div className="sk-steps">{times(4).map((s) => <Bone key={s} className="sk-step" />)}</div>
            </div>
            {times(Math.max(count - 1, 2)).map((i) => (
              <div className="sk-cart-line" key={i} aria-hidden="true">
                <Bone className="sk-thumb sk-thumb--lg" />
                <div className="sk-cart-line__text"><Bone className="sk-line sk-line--45" /><Bone className="sk-line sk-line--30" /></div>
                <Bone className="sk-line sk-line--15" />
              </div>
            ))}
          </div>
          <div className="sk-panel" aria-hidden="true">
            <Bone className="sk-line sk-line--40" />
            <Bone className="sk-line sk-line--90" />
            <Bone className="sk-line sk-line--90" />
            <Bone className="sk-line sk-line--90" />
            <Bone className="sk-line sk-line--60" />
          </div>
        </Wrap>
      );
    case "addresses":
      return (
        <Wrap label={label} name="addresses">
          {times(Math.max(count, 2)).map((i) => (
            <div className="sk-address" key={i} aria-hidden="true">
              <div className="sk-order__head"><Bone className="sk-thumb" /><div className="sk-order__text"><Bone className="sk-line sk-line--40" /><Bone className="sk-line sk-line--60" /></div></div>
              <Bone className="sk-line sk-line--80" />
              <div className="sk-card__foot"><Bone className="sk-line sk-line--25" /><Bone className="sk-line sk-line--25" /></div>
            </div>
          ))}
        </Wrap>
      );
    case "profile":
      return (
        <Wrap label={label} name="profile">
          <Bone className="sk-title" />
          <div className="sk-hero" aria-hidden="true">
            <Bone className="sk-avatar" />
            <div className="sk-order__text"><Bone className="sk-line sk-line--35 sk-line--lg" /><Bone className="sk-line sk-line--25" /></div>
            <Bone className="sk-btn" />
          </div>
          <Bone className="sk-tabs" />
          <div className="sk-panel" aria-hidden="true"><Bone className="sk-line sk-line--40" /><Bone className="sk-line sk-line--90" /><Bone className="sk-line sk-line--70" /></div>
        </Wrap>
      );
    case "editor":
      return (
        <Wrap label={label} name="editor">
          <div className="sk-panel" aria-hidden="true">
            <Bone className="sk-line sk-line--30 sk-line--lg" />
            <Bone className="sk-input" />
            <Bone className="sk-input sk-input--tall" />
            <Bone className="sk-btn" />
          </div>
          <div className="sk-cart__lines">
            {times(3).map((i) => (
              <div className="sk-cart-line" key={i} aria-hidden="true">
                <Bone className="sk-thumb sk-thumb--lg" />
                <div className="sk-cart-line__text"><Bone className="sk-line sk-line--45" /><Bone className="sk-line sk-line--30" /></div>
                <Bone className="sk-pill" />
              </div>
            ))}
          </div>
        </Wrap>
      );
    default:
      return null;
  }
}
