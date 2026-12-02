import { useTranslation } from "react-i18next";
import { Link } from "react-router";
import { useDocumentTitle } from "../../../shared/hooks/useDocumentTitle";
import { PRODUCT_PATHS } from "../../products/.routes/products.paths";
import { useProducts } from "../../products/list/hooks/useProducts";
import { usePackages as usePackagesList } from "../../core/packages/hooks/usePackages";
import { PACKAGE_PATHS } from "../../core/packages/.routes/packages.paths";
import { ProductArtwork } from "../../products/components/ProductArtwork";

export function LandingPage() {
  const { t } = useTranslation("auth");
  useDocumentTitle(t("landing.pageTitle"));
  const productsQuery = useProducts();
  const packagesQuery = usePackagesList();
  const products = productsQuery.data ?? [];
  const packages = packagesQuery.data ?? [];

  return (
    <main className="landing-page">
      <section id="landing-home" className="landing-hero" aria-labelledby="landing-hero-title">
        <div className="landing-hero-copy">
          <h1 id="landing-hero-title">{t("landing.heroTitle")}</h1>
          <p>{t("landing.heroSubtitle")}</p>
          <Link className="landing-hero-link" to={PRODUCT_PATHS.list}>{t("landing.browse")}</Link>
        </div>
        <div className="landing-hero-visual">
          <ProductArtwork
            name={products[0]?.name ?? "مثقاب كهربائي"}
            media={products[0]?.media}
            className="landing-hero-tool"
          />
          <div className="landing-hero-shadow" />
          <span className="landing-hero-badge">معدات للإيجار</span>
        </div>
      </section>
      <section id="landing-products" className="landing-section" aria-labelledby="landing-products-title">
        <div className="landing-section-heading">
          <h2 id="landing-products-title">الأكثر طلباً</h2>
          <Link className="landing-view-all" to={PRODUCT_PATHS.list}>
            عرض كل المنتجات
          </Link>
        </div>
        {productsQuery.isError && (
          <div className="feature-error-row" role="alert">
            <p>تعذر تحميل المنتجات.</p>
            <button className="feature-button-secondary" type="button" onClick={() => void productsQuery.refetch()}>
              حاول مرة أخرى
            </button>
          </div>
        )}
        {!productsQuery.isPending && !productsQuery.isError && products.length === 0 && (
          <div className="landing-empty-state">
            <p>لا توجد منتجات متاحة حاليًا.</p>
            <Link className="landing-view-all" to={PRODUCT_PATHS.list}>تصفح المنتجات</Link>
          </div>
        )}
        {productsQuery.isPending && (
          <div className="landing-product-grid" role="status" aria-label="جارٍ تحميل المنتجات">
            {Array.from({ length: 4 }, (_, index) => <div className="product-card-skeleton" key={index} aria-hidden="true" />)}
          </div>
        )}
        <div className="landing-product-grid">
          {products.slice(0, 4).map((product) => (
            <article className="landing-product-card" key={product.id}>
              <ProductArtwork name={product.name} media={product.media} className="landing-product-visual" />
              <div className="landing-product-info">
                <h3>{product.name}</h3>
                <p>{product.description ?? "تعرّف على المواصفات والوحدات المتاحة."}</p>
                <Link
                  className="landing-product-link"
                  to={PRODUCT_PATHS.details.replace(":productId", product.id)}
                >
                  عرض المنتج
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>
      <section id="landing-packages" className="landing-section" aria-labelledby="landing-packages-title">
        <div className="landing-section-heading">
          <h2 id="landing-packages-title">الباقات</h2>
          <Link className="landing-view-all" to={PACKAGE_PATHS.list}>
            عرض الكل
          </Link>
        </div>
        {packagesQuery.isError && (
          <div className="feature-error-row" role="alert">
            <p>تعذر تحميل الباقات.</p>
            <button className="feature-button-secondary" type="button" onClick={() => void packagesQuery.refetch()}>
              حاول مرة أخرى
            </button>
          </div>
        )}
        {!packagesQuery.isPending && !packagesQuery.isError && packages.length === 0 && (
          <div className="landing-empty-state">
            <p>لا توجد باقات متاحة حاليًا.</p>
            <Link className="landing-view-all" to={PACKAGE_PATHS.list}>تصفح الباقات</Link>
          </div>
        )}
        {packagesQuery.isPending && (
          <div className="landing-package-grid" role="status" aria-label="جارٍ تحميل الباقات">
            {Array.from({ length: 4 }, (_, index) => <div className="landing-skeleton package-skeleton" key={index} aria-hidden="true" />)}
          </div>
        )}
        <div className="landing-package-grid">
          {packages.slice(0, 4).map((item) => (
            <article className="landing-package-card" key={item.id}>
              <div className="landing-package-mark" aria-hidden="true">
                <span />
                <span />
                <span />
              </div>
              <div className="landing-package-info">
                <h3>{item.name}</h3>
                <p>{item.description ?? "مجموعة أدوات متكاملة لبدء مشروعك."}</p>
                <Link
                  className="landing-package-link"
                  to={PACKAGE_PATHS.details.replace(":packageId", item.id ?? "")}
                >
                  عرض الباقة
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>
    
    </main>
  );
}