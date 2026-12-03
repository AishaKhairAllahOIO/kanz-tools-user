import { useSearchParams } from "react-router";
import { useDocumentTitle } from "../../../../shared/hooks/useDocumentTitle";
import { PageSkeleton } from "../../../../shared/components/PageSkeleton";
import { StatePanel } from "../../../../shared/components/StatePanel";
import { CloseIcon, SearchIcon } from "../../../../shared/components/icons";
import { useAddCartLine } from "../../../booking/cart/hooks/useAddCartLine";
import { useAddToCartAndOpen } from "../../../booking/cart/hooks/useAddToCartAndOpen";
import { ProductCard } from "../../../landing/components/shared/ProductCard";
import { usePackages } from "../hooks/usePackages";
import { packageToCard } from "../lib/packageCard";

export function PackagesPage() {
  useDocumentTitle("الباقات");
  const [searchParams, setSearchParams] = useSearchParams();
  const search = searchParams.get("search") ?? "";
  const packagesQuery = usePackages();
  const cart = useAddToCartAndOpen();
  const quickAdd = useAddCartLine();

  const term = search.trim().toLocaleLowerCase();
  const packages = (packagesQuery.data ?? []).filter((item) => {
    if (!term) return true;
    return `${item.name ?? ""} ${item.description ?? ""}`.toLocaleLowerCase().includes(term);
  });

  function setSearch(value: string) {
    const next = new URLSearchParams(searchParams);
    if (value) next.set("search", value);
    else next.delete("search");
    setSearchParams(next, { replace: true });
  }

  return (
    <main className="kt-scope kt-page products-page">
      <h1 className="kt-sr-only">الباقات</h1>

      <div className="products-search" role="search">
        <SearchIcon className="products-search__icon" />
        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="مثال: باقة تجديد، دهان، سباكة"
          aria-label="ابحث عن باقة"
        />
        <button type="button" className="products-search__clear" aria-label="مسح البحث" onClick={() => setSearch("")}>
          <CloseIcon width={22} height={22} />
        </button>
      </div>

      {packagesQuery.isPending && <PageSkeleton label="جارٍ تحميل الباقات" layout="grid" count={6} />}

      {packagesQuery.isError && (
        <StatePanel
          variant="error"
          title="تعذر تحميل الباقات"
          description="تحقق من اتصالك بالإنترنت ثم حاول مرة أخرى."
          actions={<button className="kt-btn" type="button" onClick={() => void packagesQuery.refetch()}>حاول مرة أخرى</button>}
        />
      )}

      {packagesQuery.isSuccess && packages.length === 0 && (
        term ? (
          <section className="products-empty" role="status">
            <span className="products-empty__icon"><SearchIcon width={30} height={30} /></span>
            <h2 className="products-empty__title">لم نجد باقات مطابقة لبحثك</h2>
            <p className="products-empty__text">جرب تغيير كلمات البحث لعرض جميع الباقات المتاحة.</p>
            <button className="products-empty__reset" type="button" onClick={() => setSearch("")}>
              إعادة ضبط الفلتر
            </button>
          </section>
        ) : (
          <StatePanel variant="empty" title="لا توجد باقات متاحة حاليًا" description="ستظهر الباقات هنا عند توفرها." />
        )
      )}

      {packages.length > 0 && (
        <div className="catalog-grid">
          {packages.map((item) => (
            <ProductCard
              key={item.id}
              variant="package"
              card={{
                ...packageToCard(item),
                busy: cart.isPending,
                onDropAdd: () => {
                  if (item.id) quickAdd.mutate({ lineType: "CURATED", packageId: item.id });
                },
                onAdd: () => {
                  if (item.id) void cart.add({ lineType: "CURATED", packageId: item.id });
                },
              }}
            />
          ))}
        </div>
      )}
    </main>
  );
}
