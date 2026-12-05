import { useDebounce } from "@shared/hooks/useDebounce";
import { useSearchParams } from "react-router";
import { useDocumentTitle } from "@shared/hooks/useDocumentTitle";
import { PageSkeleton } from "@shared/components/PageSkeleton";
import { StatePanel } from "@shared/components/StatePanel";
import { CloseIcon, SearchIcon } from "@shared/components/icons";
import { useCategories } from "@features/catalog/categories";
import { useAddCartLine } from "@features/booking/cart";
import { useAddToCartAndOpen } from "@features/booking/cart";
import { CatalogFilter } from "@features/catalog/components/CatalogFilter";
import { ProductCard } from "@features/catalog/components/ProductCard";
import { useOwnUnitIds } from "@features/provider";
import { dailyPrice, unitToCard } from "../utils/unitCard";
import { useCatalogUnits } from "../hooks/useCatalogUnits";
import { Pagination } from "@shared/components/Pagination";
import { usePagination } from "@shared/hooks/usePagination";
import { useTranslation } from "react-i18next";

function matchesSearch(text: string, term: string) {
  return text.toLocaleLowerCase().includes(term.toLocaleLowerCase());
}

export function ProductsPage() {
  const { t } = useTranslation();
  useDocumentTitle(t("catalog:products.title"));
  const [searchParams, setSearchParams] = useSearchParams();
  const search = searchParams.get("search") ?? "";
  const categorySlug = searchParams.get("category") ?? "";
  const categoriesQuery = useCategories();
  const unitsQuery = useCatalogUnits();
  const cart = useAddToCartAndOpen();
  const quickAdd = useAddCartLine();
  const isOwn = useOwnUnitIds();

  const selectedCategory = (categoriesQuery.data ?? []).find((category) => category.slug === categorySlug);
  const term = useDebounce(search.trim());
  const sort = searchParams.get("sort") ?? "";
  const filtered = (unitsQuery.data ?? []).filter((unit) => {
    if (selectedCategory && unit.product?.categoryId !== selectedCategory.id) return false;
    if (!term) return true;
    return matchesSearch(
      `${unit.title ?? ""} ${unit.description ?? ""} ${unit.product?.name ?? ""} ${unit.variant?.name ?? ""}`,
      term,
    );
  });
  const price = (unit: (typeof filtered)[number]) => Number(dailyPrice(unit) ?? Number.POSITIVE_INFINITY);
  const units = sort === "priceAsc" ? [...filtered].sort((a, b) => price(a) - price(b))
    : sort === "priceDesc" ? [...filtered].sort((a, b) => (price(b) === Infinity ? -1 : price(b)) - (price(a) === Infinity ? -1 : price(a)))
    : filtered;
  const isFiltered = Boolean(term || selectedCategory);
  const paging = usePagination(units, 12, `${term}|${categorySlug}|${sort}`);

  function setParam(key: string, value: string) {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    setSearchParams(next, { replace: true });
  }

  function setSearch(value: string) {
    const next = new URLSearchParams(searchParams);
    if (value) next.set("search", value);
    else next.delete("search");
    setSearchParams(next, { replace: true });
  }

  return (
    <main className="kt-scope kt-page products-page">
      <h1 className="products-page__title">{t("catalog:products.title")}</h1>

      <div className="products-toolbar">
      <CatalogFilter
        groups={[
          { key: "category", title: t("catalog:filters.category"), value: selectedCategory ? categorySlug : "", options: (categoriesQuery.data ?? []).map((category) => ({ value: category.slug, label: category.name })) },
          { key: "sort", title: t("catalog:filters.sort"), value: sort, options: [{ value: "priceAsc", label: t("catalog:filters.priceAsc") }, { value: "priceDesc", label: t("catalog:filters.priceDesc") }] },
        ]}
        onChange={setParam}
        onReset={() => { const next = new URLSearchParams(searchParams); next.delete("category"); next.delete("sort"); setSearchParams(next, { replace: true }); }}
      />
      <div className="products-search" role="search">
        <SearchIcon className="products-search__icon" />
        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder={t("catalog:products.searchExample")}
          aria-label={t("catalog:products.searchLabel")}
        />
        <button type="button" className="products-search__clear" hidden={!search} aria-label={t("catalog:products.clearSearch")} onClick={() => setSearch("")}>
          <CloseIcon width={22} height={22} />
        </button>
      </div>
      </div>

      {unitsQuery.isPending && <PageSkeleton label={t("catalog:products.loading")} shape="cards" count={6} />}

      {unitsQuery.isError && (
        <StatePanel
          variant="error"
          title={t("catalog:products.loadFailed")}
          description={t("catalog:products.loadFailedHint")}
          actions={<button className="kt-btn" type="button" onClick={() => void unitsQuery.refetch()}>{t("catalog:products.retry")}</button>}
        />
      )}

      {unitsQuery.isSuccess && units.length === 0 && (
        isFiltered ? (
          <section className="products-empty" role="status">
            <span className="products-empty__icon"><SearchIcon width={30} height={30} /></span>
            <h2 className="products-empty__title">{t("catalog:products.noMatchTitle")}</h2>
            <p className="products-empty__text">{t("catalog:products.noMatchHint")}</p>
            <button className="products-empty__reset" type="button" onClick={() => setSearchParams(new URLSearchParams(), { replace: true })}>{t("catalog:products.resetFilter")}</button>
          </section>
        ) : (
          <StatePanel variant="empty" title={t("catalog:products.emptyTitle")} description={t("catalog:products.emptyHint")} />
        )
      )}

      {units.length > 0 && (
        <div className="catalog-grid" id="catalog-list">
          {paging.pageItems.map((unit) => (
            <ProductCard
              key={unit.id}
              variant="tool"
              card={{
                ...unitToCard(unit),
                busy: cart.isPending,
                locked: isOwn(unit.id),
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
      <Pagination page={paging.page} pageCount={paging.pageCount} onChange={paging.setPage} scrollTarget="#catalog-list" />
    </main>
  );
}
