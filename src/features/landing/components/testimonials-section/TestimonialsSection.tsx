import { useRef, useState } from "react";
import { TESTIMONIALS_CONTENT } from "@features/landing/utils/landing.content";
import { StarRating } from "@shared/ui/StarRating";
import avatarNour from "@assets/images/landing/reviews/avatar-nour.webp";
import avatarTareqWide from "@assets/images/landing/reviews/avatar-tareq-wide.webp";
import avatarTareq from "@assets/images/landing/reviews/avatar-tareq.webp";
import starHalf from "@assets/icons/landing-reviews/star-half.svg";
import starFull from "@assets/icons/landing-reviews/star-full.svg";

type Testimonial = (typeof TESTIMONIALS_CONTENT.cards)[number];

const AVATARS = {
  nour: avatarNour,
  tareqWide: avatarTareqWide,
  tareq: avatarTareq,
} as const;

function TestimonialCard({ card }: { card: Testimonial }) {
  const { role, rating } = TESTIMONIALS_CONTENT;

  return (
    <figure className={`kt-review kt-review--${card.avatar}`}>
      <div className="kt-review__column">
        <div className="kt-review__profile">
          <div className="kt-review__avatar-slot">
            <span className="kt-review__avatar">
              <img width={215} height={215} loading="lazy" decoding="async" src={AVATARS[card.avatar]} alt="" />
            </span>
          </div>
          <p className="kt-review__name" dir="auto">
            {card.name}
          </p>
          <p className="kt-review__role" dir="auto">
            {role}
          </p>
          <div className="kt-review__rating">
            <span className="kt-review__rating-value">{rating}</span>
            <StarRating firstStar={starHalf} otherStars={starFull} size={16} flipFirst />
          </div>
        </div>

        <div className="kt-review__quote-slot">
          <blockquote className="kt-review__quote">
            {card.quote.map((line) => (
              <p key={line} dir="auto">
                {line}
              </p>
            ))}
          </blockquote>
        </div>
      </div>
    </figure>
  );
}

export function TestimonialsSection() {
  const { title, subtitle, cards } = TESTIMONIALS_CONTENT;
  const row = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  function onScroll() {
    const el = row.current;
    if (!el || !el.clientWidth) return;
    setActive(Math.max(0, Math.min(cards.length - 1, Math.round(Math.abs(el.scrollLeft) / el.clientWidth))));
  }

  function goTo(index: number) {
    const el = row.current;
    if (!el) return;
    const sign = getComputedStyle(el).direction === "rtl" ? -1 : 1;
    el.scrollTo({ left: sign * index * el.clientWidth, behavior: "smooth" });
  }

  return (
    <section className="kt-reviews" aria-labelledby="landing-reviews-title">
      <div className="kt-reviews__header" data-reveal>
        <div className="kt-reviews__header-stack">
          <h2 id="landing-reviews-title" className="kt-reviews__title" dir="auto">
            {title}
          </h2>
          <p className="kt-reviews__subtitle" dir="auto">
            {subtitle}
          </p>
        </div>
      </div>

      <div ref={row} className="kt-reviews__row" data-reveal-group onScroll={onScroll}>
        {cards.map((card) => (
          <TestimonialCard key={card.id} card={card} />
        ))}
      </div>

      <div className="kt-reviews__nav">
        <button type="button" className="kt-reviews__arrow kt-reviews__arrow--prev" aria-label="السابق" disabled={active === 0} onClick={() => goTo(active - 1)}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m9 6 6 6-6 6" transform="scale(-1 1) translate(-24 0)" /></svg>
        </button>
      <div className="kt-reviews__dots" role="tablist" aria-label={title}>
        {cards.map((card, index) => (
          <button
            key={card.id}
            type="button"
            role="tab"
            aria-selected={index === active}
            aria-label={`${index + 1} / ${cards.length}`}
            className={`kt-reviews__dot${index === active ? " is-active" : ""}`}
            onClick={() => goTo(index)}
          />
        ))}
      </div>
        <button type="button" className="kt-reviews__arrow kt-reviews__arrow--next" aria-label="التالي" disabled={active === cards.length - 1} onClick={() => goTo(active + 1)}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m9 6 6 6-6 6" /></svg>
        </button>
      </div>
    </section>
  );
}
