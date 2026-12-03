import { Link } from "react-router";
import { POPULAR_TOOLS_CONTENT } from "../../content/landing.content";
import { PRODUCT_PATHS } from "../../../products/.routes/products.paths";
import { unitToCard } from "../../../products/lib/unitCard";
import { useAddToCartAndOpen } from "../../../booking/cart/hooks/useAddToCartAndOpen";
import { useAddCartLine } from "../../../booking/cart/hooks/useAddCartLine";
import { useLandingUnits } from "../../hooks/useLandingCatalog";
import { ProductCard, type ProductCardView } from "../shared/ProductCard";

export function PopularToolsSection() {
  const { title, viewAll, cards } = POPULAR_TOOLS_CONTENT;
  const unitsQuery = useLandingUnits();
  const cart = useAddToCartAndOpen();
  const quickAdd = useAddCartLine();
  const units = unitsQuery.data ?? [];
  const views: ProductCardView[] = units.length
    ? units.map((unit) => ({
        ...unitToCard(unit),
        busy: cart.isPending,
        onDropAdd: () => {
          if (unit.id) quickAdd.mutate({ lineType: "CUSTOM", items: [{ unitId: unit.id }] });
        },
        onAdd: () => {
          if (unit.id) void cart.add({ lineType: "CUSTOM", items: [{ unitId: unit.id }] });
        },
      }))
    : cards;

  return (
    <section id="landing-products" className="kt-tools" aria-labelledby="landing-products-title">
      <h2 id="landing-products-title" className="kt-tools__title" data-reveal>
        {title}
      </h2>

      <div className="kt-card-grid" data-reveal-group>
        {views.map((card) => (
          <ProductCard key={card.id} variant="tool" card={card} />
        ))}
      </div>

      <Link to={PRODUCT_PATHS.list} className="kt-tools__more" data-reveal>
        {viewAll}
      </Link>
    </section>
  );
}
