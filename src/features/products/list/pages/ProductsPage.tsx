import { Link, useSearchParams } from "react-router";
import { FeaturePage } from "../../../../shared/components/FeaturePage";
import { useCategories } from "../../../core/categories/hooks/useCategories";
import { CATEGORY_PATHS } from "../../../core/categories/.routes/categories.paths";
import { useProducts } from "../hooks/useProducts";
import { PRODUCT_PATHS } from "../../.routes/products.paths";
import { ProductArtwork } from "../../components/ProductArtwork";

const PRODUCT_SKELETONS = Array.from({ length: 6 }, (_, index) => index);

export function ProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const search = searchParams.get("search") ?? "";
  const categorySlug = searchParams.get("category") ?? "";
  const categoriesQuery = useCategories();
  const categories = categoriesQuery.data ?? [];
  const selectedCategory = categories.find((category) => category.slug === categorySlug);
  const productsQuery = useProducts({ categoryId: selectedCategory?.id });
  const products = (productsQuery.data ?? []).filter((product) =>
    !search.trim() || `${product.name} ${product.description ?? ""}`.toLocaleLowerCase().includes(search.trim().toLocaleLowerCase()),
  );

  function updateFilter(key: "search" | "category", value: string) {
    const nextSearchParams = new URLSearchParams(searchParams);
    if (value) nextSearchParams.set(key, value);
    else nextSearchParams.delete(key);
    setSearchParams(nextSearchParams, { replace: true });
  }

  return (
    <FeaturePage title="المنتجات" description="اختر الأداة المناسبة لمشروعك.">
      <section className="feature-card">
        <div className="feature-grid">
          <label className="feature-field">
            ابحث عن أداة
            <input
              type="search"
              value={search}
              onChange={(event) => updateFilter("search", event.target.value)}
              placeholder="مثقاب، منشار، غسالة ضغط..."
            />
          </label>
          <label className="feature-field">
            الفئة
            <select value={categorySlug} onChange={(event) => updateFilter("category", event.target.value)}>
              <option value="">كل الفئات</option>
              {categories.map((category) => (
                <option key={category.id} value={category.slug}>{category.name}</option>
              ))}
            </select>
          </label>
        </div>
        {categoriesQuery.isError && (
          <div className="feature-error-row" role="alert">
            <p>تعذر تحميل الفئات.</p>
            <button className="feature-button-secondary" type="button" onClick={() => void categoriesQuery.refetch()}>
              حاول مرة أخرى
            </button>
          </div>
        )}
      </section>
      {productsQuery.isPending && (
        <div className="product-catalog-grid" role="status" aria-label="جارٍ تحميل المنتجات">
          {PRODUCT_SKELETONS.map((item) => <div className="product-card-skeleton" key={item} aria-hidden="true" />)}
        </div>
      )}
      {productsQuery.isError && (
        <div className="feature-error-row" role="alert">
          <p>تعذر تحميل المنتجات.</p>
          <button className="feature-button-secondary" type="button" onClick={() => void productsQuery.refetch()}>
            حاول مرة أخرى
          </button>
        </div>
      )}
      {!productsQuery.isPending && !productsQuery.isError && products.length === 0 && (
        <section className="feature-card product-empty-state">
          <h2>ما لقينا منتجات بهذا البحث</h2>
          <p>غيّر كلمة البحث أو اعرض كل الفئات.</p>
          <button
            className="feature-button-secondary"
            type="button"
            onClick={() => setSearchParams(new URLSearchParams(), { replace: true })}
          >
            عرض كل المنتجات
          </button>
        </section>
      )}
      <div className="product-catalog-grid" aria-live="polite">
        {products.map((product) => {
          const category = categories.find((item) => item.id === product.categoryId);
          return (
            <article className="product-card" key={product.id}>
              <Link
                className="product-card-art-link"
                to={PRODUCT_PATHS.details.replace(":productId", product.id)}
                aria-label={`تفاصيل ${product.name}`}
              >
                <ProductArtwork name={product.name} media={product.media} />
              </Link>
              <div className="product-card-content">
                <p className="feature-status">{category?.name ?? "أداة للإيجار"}</p>
                <h2>{product.name}</h2>
                <p>{product.description ?? "اختر المواصفات والوحدة المناسبة من صفحة المنتج."}</p>
                <div className="feature-actions">
                  <Link className="feature-button" to={PRODUCT_PATHS.details.replace(":productId", product.id)}>
                    استعرض الوحدات
                  </Link>
                {category && (
                  <Link
                    className="feature-button-secondary"
                    to={CATEGORY_PATHS.details.replace(":categoryId", category.id)}
                  >
                    منتجات الفئة
                  </Link>
                )}
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </FeaturePage>
  );
}
