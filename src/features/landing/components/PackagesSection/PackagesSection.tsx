import { Link, useNavigate } from "react-router";
import { PACKAGE_PHOTO } from "@features/landing/utils/cardPhotos";
import { LANDING_ROW_SIZE, PACKAGES_CONTENT } from "@features/landing/utils/landing.content";
import { PACKAGE_PATHS } from "@features/catalog/packages/routes";
import { packageToCard } from "@features/catalog/packages";
import { usePackages, usePackageToolInfo, usePackageRatings } from "@features/catalog/packages";
import { ratingToCard } from "@features/reviews";
import { useAddToCartAndOpen } from "@features/booking/cart";
import { useAddCartLine } from "@features/booking/cart";
import { ProductCard, type ProductCardView } from "@features/catalog";

export function PackagesSection() {
  const navigate = useNavigate();
  const { title, viewAll, cards } = PACKAGES_CONTENT;
  const packagesQuery = usePackages();
  const toolInfo = usePackageToolInfo();
  const cart = useAddToCartAndOpen();
  const quickAdd = useAddCartLine();
  const packages = (packagesQuery.data ?? []).slice(0, LANDING_ROW_SIZE);
  const ratingOf = usePackageRatings(packages);
  const views: ProductCardView[] = packages.length
    ? packages.map((item) => ({
        ...packageToCard(item, toolInfo),
        ...ratingToCard(ratingOf(item)),
        busy: cart.isPending,
        onDropAdd: () => {
          if (item.id) quickAdd.mutate({ lineType: "CURATED", packageId: item.id });
        },
        onAdd: () => {
          if (item.id) void cart.add({ lineType: "CURATED", packageId: item.id });
        },
      }))
    : cards.map((card) => ({ ...card, image: PACKAGE_PHOTO, cutout: true, detailsTo: PACKAGE_PATHS.list, onAdd: () => void navigate(PACKAGE_PATHS.list) }));

  return (
    <section id="landing-packages" className="kt-packages" aria-labelledby="landing-packages-title">
      <div className="kt-packages__inner">
        <div className="kt-packages__head" data-reveal>
          <h2 id="landing-packages-title" className="kt-packages__title">
            {title}
          </h2>
          <Link to={PACKAGE_PATHS.list} className="kt-packages__more">
            {viewAll}
          </Link>
        </div>

        <div className="kt-card-grid kt-card-grid--package" data-reveal-group>
          {views.map((card) => (
            <ProductCard key={card.id} variant="package" card={card} />
          ))}
        </div>
      </div>
    </section>
  );
}
