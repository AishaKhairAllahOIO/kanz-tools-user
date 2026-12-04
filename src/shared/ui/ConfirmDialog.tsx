import { useEffect, useId, useRef, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { t as translate } from "@shared/i18n";

export interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description?: ReactNode;
  children?: ReactNode;
  confirmLabel: string;
  cancelLabel?: string;
  tone?: "primary" | "danger";
  loading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export default function ConfirmDialog({
  open,
  title,
  description,
  children,
  confirmLabel,
  cancelLabel = translate("common:cancel"),
  tone = "primary",
  loading = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const { t } = useTranslation();
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const descId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      className="kt-dialog"
      aria-labelledby={titleId}
      aria-describedby={description ? descId : undefined}
      onCancel={(event) => {
        event.preventDefault();
        if (!loading) onCancel();
      }}
      onClick={(event) => {
        if (event.target === ref.current && !loading) onCancel();
      }}
    >
      <div className="kt-dialog__body">
        <h2 id={titleId} className="kt-dialog__title">{title}</h2>
        {description && <p id={descId} className="kt-dialog__text">{description}</p>}
        {children}
        <div className="kt-dialog__actions">
          <button
            type="button"
            className={tone === "danger" ? "kt-btn kt-btn--danger" : "kt-btn"}
            onClick={onConfirm}
            disabled={loading}
            aria-busy={loading}
          >
            {loading ? t("common:running") : confirmLabel}
          </button>
          <button type="button" className="kt-btn kt-btn--outline" onClick={onCancel} disabled={loading}>
            {cancelLabel}
          </button>
        </div>
      </div>
    </dialog>
  );
}
