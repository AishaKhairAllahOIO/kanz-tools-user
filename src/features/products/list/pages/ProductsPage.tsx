import { useSearchParams } from "react-router";
import { useDocumentTitle } from "../../../../shared/hooks/useDocumentTitle";
import { PageSkeleton } from "../../../../shared/components/PageSkeleton";
import { StatePanel } from "../../../../shared/components/StatePanel";
import { CloseIcon, SearchIcon } from "../../../../shared/components/icons";
import { useCategories } from "../../../core/categories/hooks/useCategories";
import { useAddCartLine } from "../../../booking/cart/hooks/useAddCartLine";
import { useAddToCartAndOpen } from "../../../booking/cart/hooks/useAddToCartAndOpen";
import { ProductCard } from "../../../landing/components/shared/ProductCard";
import { unitToCard } from "../../lib/unitCard";
import { useCatalogUnits } from "../hooks/useCatalogUnits";

function matchesSearch(text: string, term: string) {
  return text.toLocaleLowerCase().includes(term.toLocaleLowerCase());
}

export function ProductsPage() {
  useDocumentTitle("المنتجات");
  const [searchParams, setSearchParams] = useSearchParams();
  const search = searchParams.get("search") ?? "";
  const categorySlug = searchParams.get("category") ?? "";
  const categoriesQuery = useCategories();
  const unitsQuery = useCatalogUnits();
  const cart = useAddToCartAndOpen();
  const quickAdd = useAddCartLine();

  const selectedCategory = (categoriesQuery.data ?? []).find((category) => category.slug === categorySlug);
  const term = search.trim();
  const units = (unitsQuery.data ?? []).filter((unit) => {
    if (selectedCategory && unit.product?.categoryId !== selectedCategory.id) return false;
    if (!term) return true;
    return matchesSearch(
      `${unit.title ?? ""} ${unit.description ?? ""} ${unit.product?.name ?? ""} ${unit.variant?.name ?? ""}`,
      term,
    );
  });
  const isFiltered = Boolean(term || selectedCategory);

  function setSearch(value: string) {
    const next = new URLSearchParams(searchParams);
    if (value) next.set("search", value);
    else next.delete("search");
    setSearchParams(next, { replace: true });
  }

  return (
    <main className="kt-scope kt-page products-page">
      <h1 className="kt-sr-only">المنتجات</h1>

      <div className="products-search" role="search">
        <SearchIcon className="products-search__icon" />
        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="مثال: مثقاب ، شاكوش ، تكسير، بينسة، صاروخ"
          aria-label="ابحث عن أداة"
        />
        <button type="button" className="products-search__clear" aria-label="مسح البحث" onClick={() => setSearch("")}>
          <CloseIcon width={22} height={22} />
        </button>
      </div>

      {unitsQuery.isPending && <PageSkeleton label="جارٍ تحميل المنتجات" layout="grid" count={6} />}

      {unitsQuery.isError && (
        <StatePanel
          variant="error"
          title="تعذر تحميل المنتجات"
          description="تحقق من اتصالك بالإنترنت ثم حاول مرة أخرى."
          actions={<button className="kt-btn" type="button" onClick={() => void unitsQuery.refetch()}>حاول مرة أخرى</button>}
        />
      )}

      {unitsQuery.isSuccess && units.length === 0 && (
        isFiltered ? (
          <section className="products-empty" role="status">
            <span className="products-empty__icon"><SearchIcon width={30} height={30} /></span>
            <h2 className="products-empty__title">لم نجد معدات مطابقة لبحثك</h2>
            <p className="products-empty__text">جرب تغيير كلمات البحث أو إزالة بعض خيارات التصفية من القائمة الجانبية لعرض جميع العدد المتاحة.</p>
            <button className="products-empty__reset" type="button" onClick={() => setSearchParams(new URLSearchParams(), { replace: true })}>
              إعادة ضبط الفلتر
            </button>
          </section>
        ) : (
          <StatePanel variant="empty" title="لا توجد منتجات متاحة حاليًا" description="سنضيف أدوات جديدة قريبًا، عد لاحقًا." />
        )
      )}

      {units.length > 0 && (
        <div className="catalog-grid">
          {units.map((unit) => (
            <ProductCard
              key={unit.id}
              variant="tool"
              card={{
                ...unitToCard(unit),
                busy: cart.isPending,
                onDropAdd: () => {
                  if (unit.id) quickAdd.mutate({ lineType: "CUSTOM", items: [{ unitId: unit.id }] });
                },
                onAdd: () => {
                  if (unit.id) void cart.add({ lineType: "CUSTOM", items: [{ unitId: unit.id }] });
                },
              }}
            />
          ))}
        </div>
      )}
    </main>
  );
}
