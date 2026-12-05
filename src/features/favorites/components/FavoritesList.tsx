import { Link } from "react-router";
import { PageSkeleton } from "@shared/components/PageSkeleton";
import { StatePanel } from "@shared/components/StatePanel";
import { HeartIcon } from "@shared/components/icons";
import { PACKAGE_PATHS } from "@features/catalog/packages/routes/packages.paths";
import { usePackages } from "@features/catalog/packages";
import { packageToCard, usePackageToolInfo } from "@features/catalog/packages";
import { ProductCard } from "@features/catalog";
import { PRODUCT_PATHS } from "@features/catalog/products/routes/products.paths";
import { useCatalogUnits } from "@features/catalog/products";
import { unitToCard } from "@features/catalog/products";
import { useCustomPackages } from "@features/catalog/packages/custom/hooks/useCustomPackages";
import { customPackageDetailsPath } from "@features/catalog/packages/custom/routes/custom.paths";
import { useFavoritesStore } from "../store/favorites.store";
import { Pagination } from "@shared/components/Pagination";
import { usePagination } from "@shared/hooks/usePagination";
import { useTranslation } from "react-i18next";

export function FavoritesList() {
  const { t } = useTranslation();
  const favoriteUnits = useFavoritesStore((state) => state.units);
  const favoritePackages = useFavoritesStore((state) => state.packages);
  const favoriteCustom = useFavoritesStore((state) => state.customPackages);
  const customQuery = useCustomPackages();
  const toolInfo = usePackageToolInfo();
  const unitsQuery = useCatalogUnits();
  const packagesQuery = usePackages();

  const hasFavorites = favoriteUnits.length + favoritePackages.length + favoriteCustom.length > 0;
  const loading = hasFavorites && (unitsQuery.isPending || packagesQuery.isPending || (favoriteCustom.length > 0 && customQuery.isPending));
  const failed = hasFavorites && (unitsQuery.isError || packagesQuery.isError);

  const units = (unitsQuery.data ?? []).filter((unit) => unit.id && favoriteUnits.includes(unit.id));
  const packages = (packagesQuery.data ?? []).filter((item) => item.id && favoritePackages.includes(item.id));
  const customs = (customQuery.data ?? []).filter((item) => favoriteCustom.includes(item.id));
  const customPaging = usePagination(customs, 6);
  const packagePaging = usePagination(packages, 6);
  const unitPaging = usePagination(units, 9);
  const shown = units.length + packages.length + customs.length;

  return (
    <>
      {loading && <PageSkeleton label={t("favorites:loading")} shape="cards" count={3} />}

      {failed && (
        <StatePanel
          variant="error"
          title={t("favorites:loadFailed")}
          description={t("favorites:loadFailedHint")}
          actions={(
            <button
              className="kt-btn"
              type="button"
              onClick={() => {
                void unitsQuery.refetch();
                void packagesQuery.refetch();
              }}
            >{t("favorites:retry")}</button>
          )}
        />
      )}

      {!loading && !failed && shown === 0 && (
        <StatePanel
          variant="empty"
          icon={<HeartIcon />}
          title={t("favorites:emptyTitle")}
          description={t("favorites:emptyHint")}
          actions={(
            <>
              <Link className="kt-btn" to={PRODUCT_PATHS.list}>{t("favorites:browseProducts")}</Link>
              <Link className="kt-btn kt-btn--outline" to={PACKAGE_PATHS.list}>{t("favorites:viewPackages")}</Link>
            </>
          )}
        />
      )}

      {!loading && !failed && packages.length > 0 && (
        <section aria-label={t("favorites:packagesLabel")} className="favorites-section">
          <h2 className="favorites-section__title">{t("favorites:packages")}</h2>
          <div className="catalog-grid" id="fav-packages">
            {packagePaging.pageItems.map((item) => (
              <ProductCard key={item.id} variant="package" card={packageToCard(item, toolInfo)} />
            ))}
          </div>
          <Pagination page={packagePaging.page} pageCount={packagePaging.pageCount} onChange={packagePaging.setPage} scrollTarget="#fav-packages" />
        </section>
      )}

      {!loading && !failed && customs.length > 0 && (
        <section aria-label={t("favorites:customPackages")} className="favorites-section">
          <h2 className="favorites-section__title">{t("favorites:customPackages")}</h2>
          <div className="catalog-grid" id="fav-custom">
            {customPaging.pageItems.map((item) => (
              <ProductCard
                key={item.id}
                variant="package"
                card={{
                  ...packageToCard({ id: item.id, name: item.name, description: item.description ?? undefined, items: item.items }, toolInfo),
                  favorite: { kind: "customPackage", id: item.id },
                  detailsTo: customPackageDetailsPath(item.id),
                }}
              />
            ))}
          </div>
          <Pagination page={customPaging.page} pageCount={customPaging.pageCount} onChange={customPaging.setPage} scrollTarget="#fav-custom" />
        </section>
      )}

      {!loading && !failed && units.length > 0 && (
        <section aria-label={t("favorites:toolsLabel")} className="favorites-section">
          <h2 className="favorites-section__title">{t("favorites:tools")}</h2>
          <div className="catalog-grid" id="fav-tools">
            {unitPaging.pageItems.map((unit) => (
              <ProductCard key={unit.id} variant="tool" card={unitToCard(unit)} />
            ))}
          </div>
          <Pagination page={unitPaging.page} pageCount={unitPaging.pageCount} onChange={unitPaging.setPage} scrollTarget="#fav-tools" />
        </section>
      )}
    </>
  );
}
