import { useState } from "react";
import { useTranslation } from "react-i18next";

const STARS = [1, 2, 3, 4, 5] as const;
const STAR_PATH = "M10 1.5L12.6 7.2L18.8 7.8L14.1 12L15.5 18.1L10 15L4.5 18.1L5.9 12L1.2 7.8L7.4 7.2L10 1.5Z";

function Star({ filled, size }: { filled: boolean; size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth={filled ? 1 : 1.5} strokeLinejoin="round" aria-hidden="true">
      <path d={STAR_PATH} />
    </svg>
  );
}

export function RatingStars({ value, size = 18 }: { value: number; size?: number }) {
  const { t } = useTranslation();
  const rounded = Math.round(value);
  return (
    <span className="kt-rating-stars" role="img" aria-label={t("reviews:stars", { value: rounded })}>
      {STARS.map((star) => <Star key={star} filled={star <= rounded} size={size} />)}
    </span>
  );
}

interface RatingInputProps {
  value: number;
  onChange: (value: number) => void;
  disabled?: boolean;
}

export function RatingInput({ value, onChange, disabled }: RatingInputProps) {
  const { t } = useTranslation();
  const [hover, setHover] = useState(0);
  const shown = hover || value;
  return (
    <div className="kt-rating-input" role="radiogroup" aria-label={t("reviews:form.rating")} onMouseLeave={() => setHover(0)}>
      {STARS.map((star) => (
        <button
          key={star}
          type="button"
          role="radio"
          aria-checked={value === star}
          aria-label={t("reviews:stars", { value: star })}
          className="kt-rating-input__star"
          disabled={disabled}
          onClick={() => onChange(star)}
          onMouseEnter={() => setHover(star)}
          onFocus={() => setHover(star)}
          onBlur={() => setHover(0)}
        >
          <Star filled={star <= shown} size={32} />
        </button>
      ))}
    </div>
  );
}
