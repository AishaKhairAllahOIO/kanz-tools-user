import { Link, useNavigate } from "react-router";
import { TOOL_PHOTO } from "@features/landing/utils/cardPhotos";
import { formatRating, useUnitRatings } from "@features/reviews";
import { POPULAR_TOOLS_CONTENT } from "@features/landing/utils/landing.content";
import { PRODUCT_PATHS } from "@features/catalog/products/routes";
import { unitToCard } from "@features/catalog/products";
import { useAddToCartAndOpen } from "@features/booking/cart";
import { useAddCartLine } from "@features/booking/cart";
import { useLandingUnits } from "@features/landing/hooks/useLandingCatalog";
import { ProductCard, type ProductCardView } from "@features/catalog";

export function PopularToolsSection() {
  const navigate = useNavigate();
  const { title, viewAll, cards } = POPULAR_TOOLS_CONTENT;
  const unitsQuery = useLandingUnits();
  const cart = useAddToCartAndOpen();
  const quickAdd = useAddCartLine();
  const units = unitsQuery.data ?? [];
  const ratings = useUnitRatings(units.map((unit) => unit.id ?? ""));
  const views: ProductCardView[] = units.length
    ? units.map((unit, index) => {
        const summary = ratings[index]?.summary;
        return {
          ...unitToCard(unit),
          rating: summary ? formatRating(summary.average) : undefined,
          ratingValue: summary?.average,
          busy: cart.isPending,
          onDropAdd: () => {
            if (unit.id) quickAdd.mutate({ lineType: "CUSTOM", items: [{ unitId: unit.id }] });
          },
          onAdd: () => {
            if (unit.id) void cart.add({ lineType: "CUSTOM", items: [{ unitId: unit.id }] });
          },
        };
      })
    : cards.map((card) => ({ ...card, image: TOOL_PHOTO, cutout: true, detailsTo: PRODUCT_PATHS.list, onAdd: () => void navigate(PRODUCT_PATHS.list) }));

  return (
    <section id="landing-products" className="kt-tools" aria-labelledby="landing-products-title">
      <div className="kt-tools__inner">
        <div className="kt-tools__head" data-reveal>
          <h2 id="landing-products-title" className="kt-tools__title">
            {title}
          </h2>
          <Link to={PRODUCT_PATHS.list} className="kt-tools__more">
            {viewAll}
          </Link>
        </div>

        <div className="kt-card-grid kt-card-grid--tool" data-reveal-group>
          {views.map((card) => (
            <ProductCard key={card.id} variant="tool" card={card} />
          ))}
        </div>
      </div>
    </section>
  );
}
