import { Link, useParams } from "react-router";
import { FeaturePage } from "../../../../shared/components/FeaturePage";
import { PRODUCT_PATHS } from "../../../products/.routes/products.paths";
import { useProducts } from "../../../products/list/hooks/useProducts";
import { useCategory } from "../hooks/useCategory";
import { LoadingState } from "../../../../shared/components/LoadingState";
import { RetryState } from "../../../../shared/components/RetryState";

export function CategoryPage() {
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
      title={category?.name ?? "الفئة"}
      description={category?.description ?? "منتجات متاحة ضمن هذه الفئة."}
      backTo={PRODUCT_PATHS.list}
      backLabel="المنتجات"
      breadcrumbs={[{ label: "الرئيسية", to: "/" }, { label: "المنتجات", to: PRODUCT_PATHS.list }]}
    >
      {categoryQuery.isPending && <LoadingState label="جارٍ تحميل الفئة..." />}
      {categoryQuery.isError && (
        <RetryState message="تعذر تحميل هذه الفئة." onRetry={() => void categoryQuery.refetch()} />
      )}
      {category && productsQuery.isPending && <LoadingState label="جارٍ تحميل المنتجات..." />}
      {category && productsQuery.isError && (
        <RetryState message="تعذر تحميل المنتجات." onRetry={() => void productsQuery.refetch()} />
      )}
      {category && (
        <div className="feature-grid">
        {products.map((product) => (
          <article className="feature-card" key={product.id}>
            <h2>{product.name}</h2>
            <p>{product.description ?? "تعرّف على التفاصيل والوحدات المتاحة."}</p>
            <Link className="feature-button" to={PRODUCT_PATHS.details.replace(":productId", product.id)}>
              تفاصيل المنتج
            </Link>
          </article>
        ))}
        </div>
      )}
      {category && !productsQuery.isPending && !productsQuery.isError && products.length === 0 && (
        <section className="feature-card product-empty-state">
          <h2>لا توجد منتجات في هذه الفئة</h2>
          <p>اختر فئة أخرى أو اعرض كل المنتجات.</p>
          <Link className="feature-button-secondary" to={PRODUCT_PATHS.list}>كل المنتجات</Link>
        </section>
      )}
    </FeaturePage>
  );
}
