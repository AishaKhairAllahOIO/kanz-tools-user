import { FEATURES_CONTENT } from "@features/landing/utils/landing.content";
import supportIcon from "@assets/icons/landing-features/support.svg";
import walletIcon from "@assets/icons/landing-features/wallet.svg";
import verifiedIcon from "@assets/icons/landing-features/verified.svg";

export function FeaturesSection() {
  const { support, price, trusted } = FEATURES_CONTENT;

  return (
    <section className="kt-features" data-reveal-group>
      <article className="kt-features__card kt-features__card--support">
        <div className="kt-features__text kt-features__text--support">
          <h2 className="kt-features__title" dir="auto">
            {support.title}
          </h2>
          <p className="kt-features__caption kt-features__caption--support" dir="auto">
            {support.caption}
          </p>
        </div>
        <img loading="lazy" decoding="async" className="kt-features__icon" src={supportIcon} width={54} height={54} alt="" />
      </article>

      <article className="kt-features__card kt-features__card--price">
        <div className="kt-features__price-row">
          <div className="kt-features__text kt-features__text--price">
            <h2 className="kt-features__title" dir="auto">
              {price.title}
            </h2>
            <p className="kt-features__caption" dir="auto">
              {price.caption}
            </p>
          </div>
          <span className="kt-features__icon-box">
            <img width={32} height={31} loading="lazy" decoding="async" src={walletIcon} alt="" />
          </span>
        </div>
      </article>

      <article className="kt-features__card kt-features__card--trusted">
        <div className="kt-features__text">
          <h2 className="kt-features__title" dir="auto">
            {trusted.title}
          </h2>
          <p className="kt-features__caption" dir="auto">
            {trusted.caption}
          </p>
        </div>
        <img loading="lazy" decoding="async" className="kt-features__icon" src={verifiedIcon} width={54} height={54} alt="" />
      </article>
    </section>
  );
}
