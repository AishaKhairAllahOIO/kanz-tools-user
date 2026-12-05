import { Pagination } from "@shared/components/Pagination";
import { usePagination } from "@shared/hooks/usePagination";
import { useSearchParams } from "react-router";
import { useDocumentTitle } from "@shared/hooks/useDocumentTitle";
import { PageSkeleton } from "@shared/components/PageSkeleton";
import { StatePanel } from "@shared/components/StatePanel";
import { CloseIcon, SearchIcon } from "@shared/components/icons";
import { useAddCartLine } from "@features/booking/cart";
import { useAddToCartAndOpen } from "@features/booking/cart";
import { CatalogFilter } from "@features/catalog/components/CatalogFilter";
import { ProductCard } from "@features/catalog/components/ProductCard";
import { usePackages } from "../hooks/usePackages";
import { usePackageToolInfo } from "../hooks/usePackageToolInfo";
import { packageToCard } from "../utils/packageCard";
import { Link } from "react-router";
import { CUSTOM_PACKAGE_PATHS } from "../custom/routes/custom.paths";
import { useTranslation } from "react-i18next";

export function PackagesPage() {
  const { t } = useTranslation();
  useDocumentTitle(t("catalog:packages.title"));
  const [searchParams, setSearchParams] = useSearchParams();
  const search = searchParams.get("search") ?? "";
  const packagesQuery = usePackages();
  const toolInfo = usePackageToolInfo();
  const cart = useAddToCartAndOpen();
  const quickAdd = useAddCartLine();

  const term = search.trim().toLocaleLowerCase();
  const sort = searchParams.get("sort") ?? "";
  const filtered = (packagesQuery.data ?? []).filter((item) => {
    if (!term) return true;
    return `${item.name ?? ""} ${item.description ?? ""}`.toLocaleLowerCase().includes(term);
  });
  const count = (item: (typeof filtered)[number]) => item.items?.length ?? 0;
  const packages = sort === "itemsDesc" ? [...filtered].sort((a, b) => count(b) - count(a))
    : sort === "itemsAsc" ? [...filtered].sort((a, b) => count(a) - count(b))
    : filtered;

  const paging = usePagination(packages, 9, `${term}|${sort}`);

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
      <div className="products-page__head">
        <h1 className="products-page__title">{t("catalog:packages.title")}</h1>
        <Link className="kt-btn products-page__action" to={CUSTOM_PACKAGE_PATHS.create}>{t("catalog:custom.cta.create")}</Link>
      </div>


      <div className="products-toolbar">
      <CatalogFilter
        groups={[{ key: "sort", title: t("catalog:filters.sort"), value: sort, options: [{ value: "itemsDesc", label: t("catalog:filters.itemsDesc") }, { value: "itemsAsc", label: t("catalog:filters.itemsAsc") }] }]}
        onChange={setParam}
        onReset={() => setParam("sort", "")}
      />
      <div className="products-search" role="search">
        <SearchIcon className="products-search__icon" />
        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder={t("catalog:packages.searchExample")}
          aria-label={t("catalog:packages.searchLabel")}
        />
        <button type="button" className="products-search__clear" hidden={!search} aria-label={t("catalog:packages.clearSearch")} onClick={() => setSearch("")}>
          <CloseIcon width={22} height={22} />
        </button>
      </div>
      </div>

      {packagesQuery.isPending && <PageSkeleton label={t("catalog:packages.loading")} shape="cards" count={6} />}

      {packagesQuery.isError && (
        <StatePanel
          variant="error"
          title={t("catalog:packages.loadFailed")}
          description={t("catalog:packages.loadFailedHint")}
          actions={<button className="kt-btn" type="button" onClick={() => void packagesQuery.refetch()}>{t("catalog:packages.retry")}</button>}
        />
      )}

      {packagesQuery.isSuccess && packages.length === 0 && (
        term ? (
          <section className="products-empty" role="status">
            <span className="products-empty__icon"><SearchIcon width={30} height={30} /></span>
            <h2 className="products-empty__title">{t("catalog:packages.noMatchTitle")}</h2>
            <p className="products-empty__text">{t("catalog:packages.noMatchHint")}</p>
            <button className="products-empty__reset" type="button" onClick={() => setSearch("")}>{t("catalog:packages.resetFilter")}</button>
          </section>
        ) : (
          <StatePanel variant="empty" title={t("catalog:packages.emptyTitle")} description={t("catalog:packages.emptyHint")} />
        )
      )}

      {packages.length > 0 && (
        <div className="catalog-grid" id="catalog-list">
          {paging.pageItems.map((item) => (
            <ProductCard
              key={item.id}
              variant="package"
              card={{
                ...packageToCard(item, toolInfo),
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
      <Pagination page={paging.page} pageCount={paging.pageCount} onChange={paging.setPage} scrollTarget="#catalog-list" />
    </main>
  );
}
