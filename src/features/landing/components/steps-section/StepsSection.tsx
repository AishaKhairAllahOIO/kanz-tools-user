import { STEPS_CONTENT } from "@features/landing/utils/landing.content";
import badgeThree from "@assets/icons/landing-steps/badge-3.svg";
import badgeTwo from "@assets/icons/landing-steps/badge-2.svg";
import badgeOne from "@assets/icons/landing-steps/badge-1.svg";

export function StepsSection() {
  const { useAndReturn, book, pick } = STEPS_CONTENT;

  return (
    <section className="kt-steps" data-reveal-group>
      <article className="kt-steps__card kt-steps__card--first">
        <div className="kt-steps__head">
          <div className="kt-steps__title-slot">
            <h2 className="kt-steps__title" dir="auto">
              {useAndReturn.title}
            </h2>
          </div>
          <img width={75} height={69} loading="lazy" decoding="async" className="kt-steps__badge-art" src={badgeThree} alt="" />
        </div>
        <div className="kt-steps__description-slot kt-steps__description-slot--center">
          <p className="kt-steps__description" dir="auto">
            {useAndReturn.description}
          </p>
        </div>
      </article>

      <article className="kt-steps__card kt-steps__card--second">
        <div className="kt-steps__head">
          <div className="kt-steps__title-slot">
            <h2 className="kt-steps__title" dir="auto">
              {book.title}
            </h2>
          </div>
          <div className="kt-steps__badge kt-steps__badge--two">
            <img width={56} height={52} loading="lazy" decoding="async" src={badgeTwo} alt="" />
            <span className="kt-steps__badge-number">{book.number}</span>
          </div>
        </div>
        <div className="kt-steps__description-slot kt-steps__description-slot--center">
          <p className="kt-steps__description" dir="auto">
            {book.description}
          </p>
        </div>
      </article>

      <article className="kt-steps__card">
        <div className="kt-steps__head">
          <div className="kt-steps__title-slot">
            <h2 className="kt-steps__title" dir="auto">
              {pick.title}
            </h2>
          </div>
          <div className="kt-steps__badge kt-steps__badge--one">
            <img width={56} height={53} loading="lazy" decoding="async" src={badgeOne} alt="" />
            <span className="kt-steps__badge-number">{pick.number}</span>
          </div>
        </div>
        <div className="kt-steps__description-slot kt-steps__description-slot--end">
          <p className="kt-steps__description" dir="auto">
            {pick.description}
          </p>
        </div>
      </article>
    </section>
  );
}
