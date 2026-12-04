import { useEffect, useId, useRef } from "react";
import { toast } from "@shared/hooks/toast.store";
import type { Address } from "@features/profile";
import { useCreateAddress } from "../hooks/useCreateAddress";
import { useUpdateAddress } from "../hooks/useUpdateAddress";
import { AddressForm } from "./AddressForm";
import { useTranslation } from "react-i18next";

interface Props {
  open: boolean;
  address?: Address;
  onClose: () => void;
}

export function AddressDialog({ open, address, onClose }: Props) {
  const { t } = useTranslation();
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const create = useCreateAddress();
  const update = useUpdateAddress();
  const busy = create.isPending || update.isPending;

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      className="kt-pdialog kt-pdialog--wide kt-pdialog--address"
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        if (!busy) onClose();
      }}
      onClick={(event) => {
        if (event.target === ref.current && !busy) onClose();
      }}
    >
      <div className="kt-pdialog__panel">
        <header className="kt-pdialog__head">
          <h2 id={titleId} className="kt-pdialog__title">
            {address ? t("profile:address.page.edit") : t("profile:address.page.add")}
          </h2>
          <button type="button" className="kt-pdialog__close" aria-label={t("profile:edit.close")} onClick={onClose} disabled={busy}>
            ✕
          </button>
        </header>
        <div className="kt-pdialog__body">
          {open && (
            <AddressForm
              key={address?.id ?? "new"}
              address={address}
              saving={busy}
              submitLabel={address ? t("profile:address.detailsPage.save") : t("profile:address.panel.add")}
              onCancel={onClose}
              onSubmit={(payload) => {
                const done = { onSuccess: onClose, onError: () => toast.error(t("profile:address.detailsPage.saveFailed")) };
                if (address) update.mutate({ addressId: address.id, payload }, done);
                else create.mutate(payload, done);
              }}
            />
          )}
        </div>
      </div>
    </dialog>
  );
}
