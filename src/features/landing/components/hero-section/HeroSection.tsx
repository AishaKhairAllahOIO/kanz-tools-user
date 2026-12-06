import { Link } from "react-router";
import { HERO_CONTENT } from "@features/landing/utils/landing.content";
import { TypewriterTitle } from "./TypewriterTitle";
import { typingDuration } from "./typing";
import toolsImage from "@assets/images/landing/hero/tools.webp";
import shadowWide from "@assets/icons/landing-hero/shadow-wide.svg";
import shadowLong from "@assets/icons/landing-hero/shadow-long.svg";
import iconPrice from "@assets/icons/landing-hero/icon-price.svg";
import iconTrusted from "@assets/icons/landing-hero/icon-trusted.svg";
import iconSupport from "@assets/icons/landing-hero/icon-support.svg";

type ShadowProps = { variant: "wide" | "long-back" | "long-front"; src: string };

function Shadow({ variant, src }: ShadowProps) {
  return (
    <div className={`kt-hero__shadow kt-hero__shadow--${variant}`} aria-hidden="true">
      <div className="kt-hero__shadow-tilt">
        <div className="kt-hero__shadow-box">
          <span className="kt-hero__shadow-art">
            <img src={src} alt="" />
          </span>
        </div>
      </div>
    </div>
  );
}

export function HeroSection() {
  const { titleLines, offer, cta, badges } = HERO_CONTENT;

  return (
    <section
      id="landing-home"
      className="kt-hero"
      aria-labelledby="landing-hero-title"
      style={{ "--kt-type-end": `${typingDuration(titleLines)}ms` } as React.CSSProperties}
    >
      <div className="kt-hero__canvas">
        <Shadow variant="wide" src={shadowWide} />
        <Shadow variant="long-back" src={shadowLong} />
        <Shadow variant="long-front" src={shadowLong} />

        <div className="kt-hero__tools" aria-hidden="true">
          <div className="kt-hero__tools-flip">
            <img src={toolsImage} width={591} height={394} alt="" fetchPriority="high" decoding="async" />
          </div>
        </div>

        <div className="kt-hero__content">
          <TypewriterTitle id="landing-hero-title" lines={titleLines} />

          <div className="kt-hero__actions">
            <span className="kt-hero__offer" dir="auto">
              {offer}
            </span>
            <div className="kt-hero__cta-slot">
              <Link to="/#landing-products" className="kt-hero__cta" dir="auto">
                {cta}
              </Link>
            </div>
          </div>

          <div className="kt-hero__badge-slot kt-hero__badge-slot--price">
            <div className="kt-badge kt-badge--tilt-price">
              <span className="kt-badge__label" dir="auto">
                {badges.price}
              </span>
              <span className="kt-badge__icon kt-badge__icon--price">
                <img width={9} height={9} src={iconPrice} alt="" />
              </span>
            </div>
          </div>

          <div className="kt-badge kt-hero__badge-trusted">
            <span className="kt-badge__label" dir="auto">
              {badges.trusted}
            </span>
            <img className="kt-badge__icon" src={iconTrusted} width={20} height={20} alt="" />
          </div>
        </div>

        <div className="kt-hero__badge-slot kt-hero__badge-slot--support">
          <div className="kt-badge kt-badge--tilt-support">
            <span className="kt-badge__label" dir="auto">
              {badges.support}
            </span>
            <img className="kt-badge__icon" src={iconSupport} width={20} height={20} alt="" />
          </div>
        </div>
      </div>
    </section>
  );
}
