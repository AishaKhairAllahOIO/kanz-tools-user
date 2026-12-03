import { Link } from "react-router";
import { LANDING_ROW_SIZE, PACKAGES_CONTENT } from "../../content/landing.content";
import { PACKAGE_PATHS } from "../../../core/packages/.routes/packages.paths";
import { packageToCard } from "../../../core/packages/lib/packageCard";
import { usePackages } from "../../../core/packages/hooks/usePackages";
import { useAddToCartAndOpen } from "../../../booking/cart/hooks/useAddToCartAndOpen";
import { useAddCartLine } from "../../../booking/cart/hooks/useAddCartLine";
import { ProductCard, type ProductCardView } from "../shared/ProductCard";

export function PackagesSection() {
  const { title, viewAll, cards } = PACKAGES_CONTENT;
  const packagesQuery = usePackages();
  const cart = useAddToCartAndOpen();
  const quickAdd = useAddCartLine();
  const packages = (packagesQuery.data ?? []).slice(0, LANDING_ROW_SIZE);
  const views: ProductCardView[] = packages.length
    ? packages.map((item) => ({
        ...packageToCard(item),
        busy: cart.isPending,
        onDropAdd: () => {
          if (item.id) quickAdd.mutate({ lineType: "CURATED", packageId: item.id });
        },
        onAdd: () => {
          if (item.id) void cart.add({ lineType: "CURATED", packageId: item.id });
        },
      }))
    : cards;

  return (
    <section id="landing-packages" className="kt-packages" aria-labelledby="landing-packages-title">
      <div className="kt-packages__inner">
        <h2 id="landing-packages-title" className="kt-packages__title" data-reveal>
          {title}
        </h2>

        <div className="kt-card-grid" data-reveal-group>
          {views.map((card) => (
            <ProductCard key={card.id} variant="package" card={card} />
          ))}
        </div>

        <Link to={PACKAGE_PATHS.list} className="kt-packages__more" data-reveal>
          {viewAll}
        </Link>
      </div>
    </section>
  );
}
