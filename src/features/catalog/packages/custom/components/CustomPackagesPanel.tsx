import { useState } from "react";
import { Link } from "react-router";
import { useTranslation } from "react-i18next";
import { PageSkeleton } from "@shared/components/PageSkeleton";
import { StatePanel } from "@shared/components/StatePanel";
import { BoxIcon, PlusIcon } from "@shared/components/icons";
import { LazyConfirmDialog } from "@shared/ui/LazyConfirmDialog";
import { toast } from "@shared/hooks/toast.store";
import { toApiError } from "@shared/api/ErrorClient";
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
      {list.data.length === 0 ? (
        <StatePanel
          variant="empty"
          icon={<BoxIcon />}
          title={t("catalog:custom.panel.empty")}
          description={t("catalog:custom.panel.emptyHint")}
          actions={<Link className="kt-btn" to={CUSTOM_PACKAGE_PATHS.create}>{t("catalog:custom.panel.new")}</Link>}
        />
      ) : (
        <>
          <div className="catalog-grid cp-grid">
            {list.data.map((item) => (
              <ProductCard
                key={item.id}
                variant="package"
                card={{
                  ...packageToCard({ id: item.id, name: item.name, description: item.description ?? undefined, items: item.items }, tools),
                  favorite: undefined,
                  detailsTo: customPackageDetailsPath(item.id),
                  busy: addToCart.isPending,
                  onAdd: () => addToCart.mutate({ lineType: "CURATED", packageId: item.id, customPackage: true }),
                  onRemove: () => setRemoving(item),
                  removeLabel: t("catalog:custom.panel.remove"),
                }}
              />
            ))}
            <Link className="addr-add-tile tools-add-tile cp-new-tile" to={CUSTOM_PACKAGE_PATHS.create}>
              <span className="addr-add-tile__plus" aria-hidden="true"><PlusIcon width={24} height={24} /></span>
              {t("catalog:custom.panel.new")}
              <span className="tools-add-tile__hint">{t("catalog:custom.cta.text")}</span>
            </Link>
          </div>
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
