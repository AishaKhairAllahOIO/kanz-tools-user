import { useState } from "react";
import { BuildingIcon, HomeIcon, PencilIcon, PinIcon, TrashIcon } from "@shared/components/icons";
import { AddButton, AddTile, SectionHead } from "@shared/components/AddTile";
import { Pagination } from "@shared/components/Pagination";
import { usePagination } from "@shared/hooks/usePagination";
import { PageSkeleton } from "@shared/components/PageSkeleton";
import { StatePanel } from "@shared/components/StatePanel";
import { toast } from "@shared/hooks/toast.store";
import { isServedArea } from "../utils/serviceAreas";
import { AddressDialog } from "./AddressDialog";
import { LazyConfirmDialog } from "@shared/ui/LazyConfirmDialog";
import { useAddresses } from "../hooks/useAddresses";
import { useDeleteAddress } from "../hooks/useDeleteAddress";
import { useUpdateAddress } from "../hooks/useUpdateAddress";
import { addressTitle } from "../utils/address";
import type { Address } from "@features/profile";
import { useTranslation } from "react-i18next";

const TYPE_ICON = { HOME: HomeIcon, WORK: BuildingIcon, OTHER: PinIcon } as const;

function AddressTile({ address, index, onEdit }: { address: Address; index: number; onEdit: () => void }) {
  const { t } = useTranslation();
  const update = useUpdateAddress();
  const remove = useDeleteAddress();
  const Icon = TYPE_ICON[address.addressType];
  const served = isServedArea(address.city, address.area);
  const [confirming, setConfirming] = useState(false);

  const makeDefault = () =>
    update.mutate(
      { addressId: address.id, payload: { isDefault: true } },
      { onError: () => toast.error(t("profile:address.panel.defaultFailed")) },
    );
  const del = () => remove.mutate(address.id, {
    onSuccess: () => setConfirming(false),
    onError: () => toast.error(t("profile:address.panel.deleteFailed")),
  });

  return (
    <article
      className={`addr-tile${address.isDefault ? " addr-tile--default" : ""}`}
      style={{ "--addr-i": index } as React.CSSProperties}
    >
      <header className="addr-tile__head">
        <span className="addr-tile__icon"><Icon width={22} height={22} /></span>
        <h3 className="addr-tile__title">{addressTitle(address)}</h3>
        {address.isDefault && <span className="addr-tile__badge">{t("profile:address.panel.defaultBadge")}</span>}
      </header>
      <p className="addr-tile__city">{address.city} - {address.area}</p>
      {address.street && <p className="addr-tile__street">{address.street}</p>}
      <footer className="addr-tile__foot">
        {address.isDefault ? (
          <span className={`addr-tile__status ${served ? "is-ok" : "is-bad"}`}>
            {served ? t("profile:address.panel.approved") : t("profile:address.panel.outOfRange")}
          </span>
        ) : (
          <button className="addr-tile__default" type="button" disabled={update.isPending} onClick={makeDefault}>{t("profile:address.panel.setDefault")}</button>
        )}
        <div className="addr-tile__actions">
          <button className="addr-tile__action" type="button" onClick={onEdit}><PencilIcon width={16} height={16} />{t("profile:address.edit")}</button>
          <button className="addr-tile__action addr-tile__action--danger" type="button" disabled={remove.isPending} onClick={() => setConfirming(true)}>
            <TrashIcon width={16} height={16} />{t("profile:address.delete")}</button>
        </div>
      </footer>
      <LazyConfirmDialog
        open={confirming}
        title={t("profile:address.panel.confirmDeleteTitle")}
        description={t("profile:address.panel.confirmDelete")}
        confirmLabel={t("profile:address.delete")}
        tone="danger"
        loading={remove.isPending}
        onConfirm={del}
        onCancel={() => setConfirming(false)}
      />
    </article>
  );
}

export function AddressesPanel() {
  const { t } = useTranslation();
  const query = useAddresses();
  const addresses = query.data ?? [];
  const [dialog, setDialog] = useState<{ address?: Address } | null>(null);
  const paging = usePagination(addresses, 6);

  return (
    <div className="addr-panel">
      {query.isSuccess && (
        <SectionHead
          unit={t("profile:address.panel.countUnit")}
          count={addresses.length}
          action={addresses.length > 0 && <AddButton label={t("profile:address.panel.add")} onClick={() => setDialog({})} />}
        />
      )}
      {query.isPending && <PageSkeleton label={t("profile:address.panel.loading")} count={2} shape="addresses" />}
      {query.isError && (
        <StatePanel
          variant="error"
          title={t("profile:address.panel.loadFailed")}
          actions={<button className="kt-btn" type="button" onClick={() => void query.refetch()}>{t("profile:address.panel.retry")}</button>}
        />
      )}
      {query.isSuccess && addresses.length === 0 && (
        <AddTile label={t("profile:address.panel.add")} onClick={() => setDialog({})} hint={t("profile:address.panel.emptyHint")} />
      )}
      {addresses.length > 0 && (
        <>
          <div className="addr-grid" id="addr-list">
            {paging.pageItems.map((address, index) => <AddressTile key={address.id} address={address} index={(paging.page - 1) * 6 + index} onEdit={() => setDialog({ address })} />)}
          </div>
          <Pagination page={paging.page} pageCount={paging.pageCount} onChange={paging.setPage} scrollTarget="#addr-list" />
        </>
      )}
      <AddressDialog open={dialog !== null} address={dialog?.address} onClose={() => setDialog(null)} />
    </div>
  );
}
