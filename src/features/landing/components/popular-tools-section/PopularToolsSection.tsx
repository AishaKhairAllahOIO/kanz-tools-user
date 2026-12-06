import { CardCarousel } from "../card-carousel/CardCarousel";
import { Link, useNavigate } from "react-router";
import { TOOL_PHOTO } from "@features/landing/utils/cardPhotos";
import { POPULAR_TOOLS_CONTENT } from "@features/landing/utils/landing.content";
import { PRODUCT_PATHS } from "@features/catalog/products/routes/products.paths";
import { unitToCard } from "@features/catalog/products";
import { useAddToCartAndOpen } from "@features/booking/cart";
import { useAddCartLine } from "@features/booking/cart";
import { useLandingUnits } from "@features/landing/hooks/useLandingCatalog";
import { useOwnUnitIds } from "@features/provider";
import { ProductCard, type ProductCardView } from "@features/catalog";

export function PopularToolsSection() {
  const navigate = useNavigate();
  const { title, viewAll, cards } = POPULAR_TOOLS_CONTENT;
  const unitsQuery = useLandingUnits();
  const cart = useAddToCartAndOpen();
  const quickAdd = useAddCartLine();
  const isOwn = useOwnUnitIds();
  const units = unitsQuery.data ?? [];
  const views: ProductCardView[] = units.length
    ? units.map((unit) => ({
        ...unitToCard(unit),
        busy: cart.isPending,
        locked: isOwn(unit.id),
        onDropAdd: () => {
          if (unit.id) quickAdd.mutate({ lineType: "CUSTOM", items: [{ unitId: unit.id }] });
        },
        onAdd: () => {
          if (unit.id) void cart.add({ lineType: "CUSTOM", items: [{ unitId: unit.id }] });
        },
      }))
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

        <CardCarousel className="kt-card-grid--tool">
          {views.map((card) => (
            <ProductCard key={card.id} variant="tool" card={card} />
          ))}
        </CardCarousel>
      </div>
    </section>
  );
}
