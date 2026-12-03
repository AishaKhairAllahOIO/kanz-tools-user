import { useRef } from "react";
import { useTranslation } from "react-i18next";
import heartIcon from "../../../../assets/landing/cards/heart.svg";
import { toggleFavorite, useIsFavorite, type FavoriteKind } from "../../../favorites/store/favorites.store";

export interface FavoriteTarget {
  kind: FavoriteKind;
  id: string;
}

/** 32×32 heart icon pinned to the top corner of a card's image box; saves `favorite` when given. */
export function FavoriteButton({ className, favorite }: { className?: string; favorite?: FavoriteTarget }) {
  const { t } = useTranslation("auth");
  const active = useIsFavorite(favorite?.kind ?? "unit", favorite?.id);
  // Sparkle only on the off→on transition the user caused, never on first render.
  const burst = useRef(0);
  const wasActive = useRef(active);
  if (active && !wasActive.current) burst.current += 1;
  wasActive.current = active;

  return (
    <button
      type="button"
      className={["kt-favorite", className].filter(Boolean).join(" ")}
      aria-label={t("headerMenu.favorites")}
      aria-pressed={favorite ? active : undefined}
      onClick={favorite ? () => toggleFavorite(favorite.kind, favorite.id) : undefined}
    >
      {active && burst.current > 0 && (
        <span className="kt-sparkle" key={burst.current} aria-hidden="true">
          {Array.from({ length: 6 }, (_, i) => (
            <i key={i} style={{ "--kt-angle": `${i * 60}deg` } as React.CSSProperties} />
          ))}
        </span>
      )}
      {active ? (
        <svg width={32} height={32} viewBox="0 0 32 32" aria-hidden="true" className="kt-favorite__filled" overflow="visible">
          <path d="M16 26.3333C15.7349 26.3331 15.4807 26.2276 15.2933 26.04L6.26667 16.9867C5.04515 15.7405 4.36095 14.065 4.36095 12.32C4.36095 10.575 5.04515 8.89952 6.26667 7.65333C7.50439 6.41574 9.18302 5.72048 10.9333 5.72048C12.6836 5.72048 14.3623 6.41574 15.6 7.65333L16 8L16.3733 7.62667C16.9853 7.008 17.7143 6.51727 18.5177 6.18306C19.3212 5.84886 20.1831 5.67785 21.0533 5.68C21.9226 5.67611 22.784 5.84501 23.5874 6.17691C24.3908 6.50881 25.1203 6.99707 25.7333 7.61333C26.9548 8.85953 27.639 10.535 27.639 12.28C27.639 14.025 26.9548 15.7005 25.7333 16.9467L16.7067 26C16.6173 26.1001 16.5086 26.1813 16.3872 26.2385C16.2658 26.2958 16.1341 26.328 16 26.3333Z" fill="currentColor" />
        </svg>
      ) : (
        <img src={heartIcon} width={32} height={32} alt="" />
      )}
    </button>
  );
}
