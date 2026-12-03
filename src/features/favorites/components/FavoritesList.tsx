import { Link } from "react-router";
import { PageSkeleton } from "../../../shared/components/PageSkeleton";
import { StatePanel } from "../../../shared/components/StatePanel";
import { HeartIcon } from "../../../shared/components/icons";
import { PACKAGE_PATHS } from "../../core/packages/.routes/packages.paths";
import { usePackages } from "../../core/packages/hooks/usePackages";
import { packageToCard } from "../../core/packages/lib/packageCard";
import { ProductCard } from "../../landing/components/shared/ProductCard";
import { PRODUCT_PATHS } from "../../products/.routes/products.paths";
import { useCatalogUnits } from "../../products/list/hooks/useCatalogUnits";
import { unitToCard } from "../../products/lib/unitCard";
import { useFavoritesStore } from "../store/favorites.store";

/** Saved tools and packages; shared by the favorites page and the account tab. */
export function FavoritesList() {
  const favoriteUnits = useFavoritesStore((state) => state.units);
  const favoritePackages = useFavoritesStore((state) => state.packages);
  const unitsQuery = useCatalogUnits();
  const packagesQuery = usePackages();

  const hasFavorites = favoriteUnits.length + favoritePackages.length > 0;
  const loading = hasFavorites && (unitsQuery.isPending || packagesQuery.isPending);
  const failed = hasFavorites && (unitsQuery.isError || packagesQuery.isError);

  // Items that are no longer in the catalog simply drop out of the list.
  const units = (unitsQuery.data ?? []).filter((unit) => unit.id && favoriteUnits.includes(unit.id));
  const packages = (packagesQuery.data ?? []).filter((item) => item.id && favoritePackages.includes(item.id));
  const shown = units.length + packages.length;

  return (
    <>
      {loading && <PageSkeleton label="جارٍ تحميل المفضلة" layout="grid" count={3} />}

      {failed && (
        <StatePanel
          variant="error"
          title="تعذر تحميل المفضلة"
          description="تحقق من اتصالك بالإنترنت ثم حاول مرة أخرى."
          actions={(
            <button
              className="kt-btn"
              type="button"
              onClick={() => {
                void unitsQuery.refetch();
                void packagesQuery.refetch();
              }}
            >
              حاول مرة أخرى
            </button>
          )}
        />
      )}

      {!loading && !failed && shown === 0 && (
        <StatePanel
          variant="empty"
          icon={<HeartIcon />}
          title="لا توجد عناصر في المفضلة"
          description="اضغط على القلب في أي أداة أو باقة لحفظها هنا."
          actions={(
            <>
              <Link className="kt-btn" to={PRODUCT_PATHS.list}>تصفح المنتجات</Link>
              <Link className="kt-btn kt-btn--outline" to={PACKAGE_PATHS.list}>عرض الباقات</Link>
            </>
          )}
        />
      )}

      {!loading && !failed && packages.length > 0 && (
        <section aria-label="الباقات المفضلة" className="favorites-section">
          <h2 className="favorites-section__title">الباقات</h2>
          <div className="catalog-grid">
            {packages.map((item) => (
              <ProductCard key={item.id} variant="package" card={packageToCard(item)} />
            ))}
          </div>
        </section>
      )}

      {!loading && !failed && units.length > 0 && (
        <section aria-label="الأدوات المفضلة" className="favorites-section">
          <h2 className="favorites-section__title">الأدوات</h2>
          <div className="catalog-grid">
            {units.map((unit) => (
              <ProductCard key={unit.id} variant="tool" card={unitToCard(unit)} />
            ))}
          </div>
        </section>
      )}
    </>
  );
}
