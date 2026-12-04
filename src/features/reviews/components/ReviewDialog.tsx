import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "@shared/hooks/toast.store";
import { toApiError } from "@shared/api/ErrorClient";
import { useCreateReview } from "../hooks/useReviews";
import { RatingInput } from "./RatingStars";

interface ReviewDialogProps {
  open: boolean;
  orderId: string;
  orderItemId: string;
  unitId: string;
  onClose: () => void;
}

const MAX_COMMENT = 2000;

export function ReviewDialog({ open, orderId, orderItemId, unitId, onClose }: ReviewDialogProps) {
  const { t } = useTranslation();
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const create = useCreateReview();
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [missing, setMissing] = useState(false);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      setRating(0);
      setComment("");
      setMissing(false);
      create.reset();
      dialog.showModal();
    }
    if (!open && dialog.open) dialog.close();
  }, [open, create]);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (rating < 1) {
      setMissing(true);
      return;
    }
    create.mutate(
      { orderId, orderItemId, unitId, rating, comment: comment.trim() || undefined },
      {
        onSuccess: () => {
          toast.success(t("reviews:form.sent"));
          onClose();
        },
        onError: (error) => {
          const code = toApiError(error).code;
          toast.error(code === "REVIEW_ALREADY_EXISTS" ? t("reviews:form.alreadyReviewed") : t("reviews:form.sendFailed"));
        },
      },
    );
  }

  const busy = create.isPending;

  return (
    <dialog
      ref={ref}
      className="kt-pdialog"
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        if (!busy) onClose();
      }}
      onClick={(event) => {
        if (event.target === ref.current && !busy) onClose();
      }}
    >
      <form className="kt-pdialog__panel" onSubmit={submit} noValidate>
        <header className="kt-pdialog__head">
          <h2 id={titleId} className="kt-pdialog__title">{t("reviews:form.title")}</h2>
          <button type="button" className="kt-pdialog__close" aria-label={t("reviews:form.close")} onClick={onClose} disabled={busy}>✕</button>
        </header>

        <div className="kt-pdialog__body">
          <div className="kt-pdialog__field">
            {t("reviews:form.rating")}
            <RatingInput value={rating} onChange={(value) => { setRating(value); setMissing(false); }} disabled={busy} />
            {missing && <span className="kt-pdialog__error" role="alert">{t("reviews:form.ratingRequired")}</span>}
          </div>

          <label className="kt-pdialog__field">
            {t("reviews:form.comment")}
            <textarea value={comment} onChange={(event) => setComment(event.target.value)} maxLength={MAX_COMMENT} rows={4} placeholder={t("reviews:form.commentPlaceholder")} />
          </label>
        </div>

        <footer className="kt-pdialog__foot">
          <button type="submit" className="kt-pdialog__save" disabled={busy}>{busy ? t("reviews:form.sending") : t("reviews:form.submit")}</button>
          <button type="button" className="kt-pdialog__cancel" onClick={onClose} disabled={busy}>{t("reviews:form.cancel")}</button>
        </footer>
      </form>
    </dialog>
  );
}
