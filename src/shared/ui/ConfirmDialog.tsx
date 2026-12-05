import { useCallback, useEffect, useId, useRef, useState, type ReactNode } from "react";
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
  const scrollRef = useRef<HTMLDivElement>(null);
  const hideTimer = useRef<number | undefined>(undefined);
  const [more, setMore] = useState(false);
  const [scrolling, setScrolling] = useState(false);

  const measure = useCallback(() => {
    const el = scrollRef.current;
    if (el) setMore(el.scrollHeight - el.scrollTop - el.clientHeight > 4);
  }, []);

  useEffect(() => {
    if (!open) return;
    const frame = requestAnimationFrame(measure);
    window.addEventListener("resize", measure);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", measure);
      window.clearTimeout(hideTimer.current);
    };
  }, [open, measure, children]);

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
      <header className="kt-dialog__head">
        <h2 id={titleId} className="kt-dialog__title">{title}</h2>
        <button type="button" className="kt-dialog__close" aria-label={t("common:cancel")} onClick={onCancel} disabled={loading}>✕</button>
      </header>
      <div className="kt-dialog__frame">
        <div
          ref={scrollRef}
          className={`kt-dialog__body${scrolling ? " is-scrolling" : ""}`}
          onScroll={() => {
            measure();
            setScrolling(true);
            window.clearTimeout(hideTimer.current);
            hideTimer.current = window.setTimeout(() => setScrolling(false), 900);
          }}
        >
          {description && <p id={descId} className="kt-dialog__text">{description}</p>}
          {children}
        </div>
        <div className={`kt-dialog__fade${more ? " is-visible" : ""}`} aria-hidden="true" />
      </div>
      <div className="kt-dialog__actions">
        <button type="button" className="kt-btn kt-btn--outline" onClick={onCancel} disabled={loading}>
          {cancelLabel}
        </button>
        <button
          type="button"
          className={tone === "danger" ? "kt-btn kt-btn--danger" : "kt-btn"}
          onClick={onConfirm}
          disabled={loading}
          aria-busy={loading}
        >
          {loading ? t("common:running") : confirmLabel}
        </button>
      </div>
    </dialog>
  );
}
