import { Link, useParams } from "react-router";
import { FeaturePage } from "@shared/components/FeaturePage";
import { PRODUCT_PATHS } from "@features/catalog/products/routes/products.paths";
import { useProducts } from "@features/catalog/products";
import { useCategory } from "../hooks/useCategory";
import { PageSkeleton } from "@shared/components/PageSkeleton";
import { RetryState } from "@shared/components/RetryState";
import { useTranslation } from "react-i18next";

export function CategoryPage() {
  const { t } = useTranslation();
  const { categoryId } = useParams();
  const categoryQuery = useCategory(categoryId ?? "");
  const category = categoryQuery.data;
  const productsQuery = useProducts(
    { categoryId: category?.id },
    { enabled: Boolean(category?.id) && !categoryQuery.isError },
  );
  const products = productsQuery.data ?? [];

  return (
    <FeaturePage
      title={category?.name ?? t("catalog:category.fallbackTitle")}
      description={category?.description ?? t("catalog:category.subtitle")}
    >
      {categoryQuery.isPending && <PageSkeleton label={t("catalog:category.loading")} shape="cards" count={6} />}
      {categoryQuery.isError && (
        <RetryState message={t("catalog:category.loadFailed")} onRetry={() => void categoryQuery.refetch()} />
      )}
      {category && productsQuery.isPending && <PageSkeleton label={t("catalog:category.productsLoading")} shape="cards" count={6} />}
      {category && productsQuery.isError && (
        <RetryState message={t("catalog:category.productsLoadFailed")} onRetry={() => void productsQuery.refetch()} />
      )}
      {category && (
        <div className="feature-grid">
        {products.map((product) => (
          <article className="feature-card" key={product.id}>
            <h2>{product.name}</h2>
            <p>{product.description ?? t("catalog:category.defaultDescription")}</p>
            <Link className="feature-button" to={PRODUCT_PATHS.details.replace(":productId", product.id)}>{t("catalog:category.productDetails")}</Link>
          </article>
        ))}
        </div>
      )}
      {category && !productsQuery.isPending && !productsQuery.isError && products.length === 0 && (
        <section className="feature-card product-empty-state">
          <h2>{t("catalog:category.emptyTitle")}</h2>
          <p>{t("catalog:category.emptyHint")}</p>
          <Link className="feature-button-secondary" to={PRODUCT_PATHS.list}>{t("catalog:category.allProducts")}</Link>
        </section>
      )}
    </FeaturePage>
  );
}
