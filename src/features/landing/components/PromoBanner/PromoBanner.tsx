import { Link } from "react-router";
import { BANNERS_CONTENT } from "../../content/landing.content";
import { PRODUCT_PATHS } from "../../../products/.routes/products.paths";
import rentBanner from "../../../../assets/landing/banners/rent-discount.webp";
import toolsBanner from "../../../../assets/landing/banners/rent-tools.webp";

const BANNERS = {
  rent: { src: rentBanner, alt: BANNERS_CONTENT.rent },
  tools: { src: toolsBanner, alt: BANNERS_CONTENT.tools },
} as const;

interface PromoBannerProps {
  variant: keyof typeof BANNERS;
}

/** Artwork from the design; the "احجز الان" button is a real link laid over it. */
export function PromoBanner({ variant }: PromoBannerProps) {
  const { src, alt } = BANNERS[variant];

  return (
    <div className={`kt-banner kt-banner--${variant}`} data-reveal>
      <img loading="lazy" decoding="async" className="kt-banner__art" src={src} alt={alt} />
      <Link to={PRODUCT_PATHS.list} className="kt-banner__cta" aria-label={BANNERS_CONTENT.cta} />
    </div>
  );
}
