import { useState } from "react";
import { useTranslation } from "react-i18next";
import { PageSkeleton } from "@shared/components/PageSkeleton";
import { StatePanel } from "@shared/components/StatePanel";
import { AddButton, AddTile, SectionHead } from "@shared/components/AddTile";
import { Pagination } from "@shared/components/Pagination";
import { usePagination } from "@shared/hooks/usePagination";
import { LazyConfirmDialog } from "@shared/ui/LazyConfirmDialog";
import { toast } from "@shared/hooks/toast.store";
import { toApiError } from "@shared/api/ApiError";
import { useAddCartLine } from "@features/booking/cart";
import { ProductCard } from "@features/catalog/components/ProductCard";
import { usePackageToolInfo } from "@features/catalog/packages/hooks/usePackageToolInfo";
import { packageToCard } from "@features/catalog/packages/utils/packageCard";
import { useCustomPackages, useRemoveCustomPackage } from "../hooks/useCustomPackages";
import { CUSTOM_PACKAGE_PATHS, customPackageDetailsPath } from "../routes/custom.paths";
import type { CustomPackage } from "../types";

export function CustomPackagesPanel() {
  const { t } = useTranslation();
  const list = useCustomPackages();
  const tools = usePackageToolInfo();
  const addToCart = useAddCartLine();
  const remove = useRemoveCustomPackage();
  const [removing, setRemoving] = useState<CustomPackage | null>(null);
  const paging = usePagination(list.data ?? [], 6);

  if (list.isPending) return <PageSkeleton label={t("catalog:custom.panel.loading")} count={2} shape="orders" />;
  if (list.isError) {
    return (
      <StatePanel
        variant="error"
        title={t("catalog:custom.panel.loadFailed")}
        actions={<button className="kt-btn" type="button" onClick={() => void list.refetch()}>{t("catalog:custom.panel.retry")}</button>}
      />
    );
  }

  return (
    <div className="tools-panel">
      <SectionHead
        unit={t("catalog:custom.panel.countUnit")}
        count={list.data.length}
        action={list.data.length > 0 && <AddButton label={t("catalog:custom.panel.new")} to={CUSTOM_PACKAGE_PATHS.create} />}
      />
      {list.data.length === 0 ? (
        <AddTile label={t("catalog:custom.panel.new")} to={CUSTOM_PACKAGE_PATHS.create} hint={t("catalog:custom.panel.emptyHint")} />
      ) : (
        <>
          <div className="catalog-grid cp-grid" id="cp-list">
            {paging.pageItems.map((item) => (
              <ProductCard
                key={item.id}
                variant="package"
                card={{
                  ...packageToCard({ id: item.id, name: item.name, description: item.description ?? undefined, items: item.items }, tools),
                  favorite: { kind: "customPackage", id: item.id },
                  detailsTo: customPackageDetailsPath(item.id),
                  busy: addToCart.isPending,
                  onAdd: () => addToCart.mutate({ lineType: "CURATED", packageId: item.id, customPackage: true }),
                  onRemove: () => setRemoving(item),
                  removeLabel: t("catalog:custom.panel.remove"),
                }}
              />
            ))}
          </div>
          <Pagination page={paging.page} pageCount={paging.pageCount} onChange={paging.setPage} scrollTarget="#cp-list" />
        </>
      )}

      <LazyConfirmDialog
        open={Boolean(removing)}
        tone="danger"
        title={t("catalog:custom.panel.removeTitle")}
        description={t("catalog:custom.panel.removeText")}
        confirmLabel={t("catalog:custom.panel.removeConfirm")}
        loading={remove.isPending}
        onCancel={() => setRemoving(null)}
        onConfirm={() => {
          if (!removing) return;
          remove.mutate(removing.id, {
            onSuccess: () => toast.success(t("catalog:custom.panel.removed")),
            onError: (error) => toast.error(toApiError(error).message || t("catalog:custom.panel.removeFailed")),
            onSettled: () => setRemoving(null),
          });
        }}
      />
    </div>
  );
}
