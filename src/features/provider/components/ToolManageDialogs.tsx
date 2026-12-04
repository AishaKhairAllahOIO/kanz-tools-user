import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { useTranslation } from "react-i18next";
import { toApiError } from "@shared/api/ErrorClient";
import { toast } from "@shared/hooks/toast.store";
import { Select } from "@shared/ui/Select";
import { useRequestPriceChange, useUpdateUnit } from "../hooks/useProvider";
import type { ConditionGrade, OwnUnit } from "../types/provider.types";

const GRADES: ConditionGrade[] = ["EXCELLENT", "GOOD", "FAIR", "DAMAGED"];

function useDialog(open: boolean) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);
  return ref;
}

interface Props {
  unit: OwnUnit | null;
  onClose: () => void;
}

/** Edit title / description / condition of a tool that has not reached the company yet. */
export function EditToolDialog({ unit, onClose }: Props) {
  const ref = useDialog(Boolean(unit));
  return (
    <dialog ref={ref} className="kt-pdialog" aria-label="edit" onCancel={(event) => { event.preventDefault(); onClose(); }}>
      {unit && <EditToolForm key={unit.id} unit={unit} onClose={onClose} />}
    </dialog>
  );
}

function EditToolForm({ unit, onClose }: { unit: OwnUnit; onClose: () => void }) {
  const { t } = useTranslation();
  const titleId = useId();
  const update = useUpdateUnit();
  const [title, setTitle] = useState(unit.title ?? "");
  const [description, setDescription] = useState(unit.description ?? "");
  const [condition, setCondition] = useState<ConditionGrade | "">(unit.conditionGrade ?? "");
  const [error, setError] = useState<string | null>(null);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = title.trim();
    if (name.length < 2) return setError(t("provider:publish.errors.name"));
    try {
      await update.mutateAsync({
        unitId: unit.id,
        title: name,
        ...(description.trim() ? { description: description.trim() } : {}),
        ...(condition ? { conditionGrade: condition } : {}),
      });
      toast.success(t("provider:manage.saved"));
      onClose();
    } catch (failure) {
      setError(toApiError(failure).message || t("provider:manage.saveFailed"));
    }
  }

  return (
      <form className="kt-pdialog__panel" aria-labelledby={titleId} onSubmit={(event) => void submit(event)} noValidate>
        <header className="kt-pdialog__head">
          <h2 id={titleId} className="kt-pdialog__title">{t("provider:manage.editTitle")}</h2>
          <button type="button" className="kt-pdialog__close" aria-label={t("provider:publish.close")} onClick={onClose} disabled={update.isPending}>✕</button>
        </header>
        <div className="kt-pdialog__body">
          <p className="kt-pdialog__hint">{t("provider:manage.editHint")}</p>
          <label className="kt-pdialog__field">{t("provider:manage.name")}<input value={title} onChange={(event) => setTitle(event.target.value)} maxLength={200} /></label>
          <div className="kt-pdialog__field">
            <span>{t("provider:manage.condition")}</span>
            <Select
              label={t("provider:manage.condition")}
              value={condition}
              placeholder={t("provider:publish.chooseCondition")}
              options={GRADES.map((value) => ({ value, label: t(`provider:publish.condition.${value}`) }))}
              onChange={(value) => setCondition(value as ConditionGrade)}
            />
          </div>
          <label className="kt-pdialog__field">{t("provider:manage.description")}<textarea value={description} onChange={(event) => setDescription(event.target.value)} maxLength={5000} rows={3} /></label>
          {error && <p className="kt-pdialog__error" role="alert">{error}</p>}
        </div>
        <footer className="kt-pdialog__foot">
          <button type="button" className="kt-btn kt-btn--outline" onClick={onClose} disabled={update.isPending}>{t("provider:manage.cancel")}</button>
          <button type="submit" className="kt-btn" disabled={update.isPending}>{update.isPending ? t("provider:manage.saving") : t("provider:manage.save")}</button>
        </footer>
      </form>
  );
}

/** Ask the company to change the daily price of an approved tool (applied after review). */
export function PriceChangeDialog({ unit, onClose }: Props) {
  const ref = useDialog(Boolean(unit));
  return (
    <dialog ref={ref} className="kt-pdialog" aria-label="price" onCancel={(event) => { event.preventDefault(); onClose(); }}>
      {unit && <PriceChangeForm key={unit.id} unit={unit} onClose={onClose} />}
    </dialog>
  );
}

function PriceChangeForm({ unit, onClose }: { unit: OwnUnit; onClose: () => void }) {
  const { t } = useTranslation();
  const titleId = useId();
  const request = useRequestPriceChange();
  const [price, setPrice] = useState("");
  const [error, setError] = useState<string | null>(null);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const amount = Number(price);
    if (!Number.isFinite(amount) || amount < 0.01) return setError(t("provider:manage.priceInvalid"));
    if (amount.toFixed(2) === Number(unit.rentalPrice).toFixed(2)) return setError(t("provider:manage.priceSame"));
    try {
      await request.mutateAsync({ unitId: unit.id, price: amount });
      toast.success(t("provider:manage.priceSent"));
      onClose();
    } catch (failure) {
      const api = toApiError(failure);
      setError(api.code === "PRICE_REVIEW_ALREADY_PENDING" ? t("provider:manage.pricePending") : api.message || t("provider:manage.priceFailed"));
    }
  }

  return (
      <form className="kt-pdialog__panel" aria-labelledby={titleId} onSubmit={(event) => void submit(event)} noValidate>
        <header className="kt-pdialog__head">
          <h2 id={titleId} className="kt-pdialog__title">{t("provider:manage.priceTitle")}</h2>
          <button type="button" className="kt-pdialog__close" aria-label={t("provider:publish.close")} onClick={onClose} disabled={request.isPending}>✕</button>
        </header>
        <div className="kt-pdialog__body">
          <p className="kt-pdialog__hint">{t("provider:manage.priceHint", { price: Number(unit.rentalPrice).toLocaleString("en-US") })}</p>
          <label className="kt-pdialog__field">{t("provider:manage.newPrice")}<input value={price} onChange={(event) => setPrice(event.target.value)} inputMode="decimal" dir="ltr" /></label>
          {error && <p className="kt-pdialog__error" role="alert">{error}</p>}
        </div>
        <footer className="kt-pdialog__foot">
          <button type="button" className="kt-btn kt-btn--outline" onClick={onClose} disabled={request.isPending}>{t("provider:manage.cancel")}</button>
          <button type="submit" className="kt-btn" disabled={request.isPending}>{request.isPending ? t("provider:manage.saving") : t("provider:manage.priceSend")}</button>
        </footer>
      </form>
  );
}
