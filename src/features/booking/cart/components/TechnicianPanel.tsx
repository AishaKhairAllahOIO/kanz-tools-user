import { DateTimePicker } from "../../../../shared/ui/DateTimePicker";
import { useId, useState, type FormEvent } from "react";
import { WrenchIcon } from "../../../../shared/components/icons";
import { formatMoney } from "../../../../shared/utils/formatCurrency";
import { useUpdateTechnician } from "../hooks/useUpdateTechnician";
import type { Cart } from "../types/cart.types";

const HOUR_MS = 60 * 60 * 1000;

/** ISO → value of <input type="datetime-local"> in the user's time zone. */
function toLocalInput(iso: string | null | undefined): string {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
  return local.toISOString().slice(0, 16);
}

function fromLocalInput(value: string): string | undefined {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? undefined : date.toISOString();
}

/** Suggested visit: the day the first tool arrives, 3 hours long. */
function suggestedWindow(firstItemStart: string | undefined): { start: string; end: string } {
  const start = firstItemStart ? new Date(firstItemStart) : new Date(Date.now() + 24 * HOUR_MS);
  if (!firstItemStart) start.setHours(10, 0, 0, 0);
  return { start: start.toISOString(), end: new Date(start.getTime() + 3 * HOUR_MS).toISOString() };
}

interface TechnicianPanelProps {
  cart: Cart;
  /** Rental start of the earliest item, used as the suggested visit time. */
  firstItemStart?: string;
}

export function TechnicianPanel({ cart, firstItemStart }: TechnicianPanelProps) {
  const update = useUpdateTechnician();
  const switchId = useId();
  const requested = Boolean(cart.technicianRequested);
  const [start, setStart] = useState(toLocalInput(cart.technicianStartAt));
  const [end, setEnd] = useState(toLocalInput(cart.technicianEndAt));
  const [formError, setFormError] = useState<string>();

  const saved =
    toLocalInput(cart.technicianStartAt) === start && toLocalInput(cart.technicianEndAt) === end;

  function toggle(next: boolean) {
    setFormError(undefined);
    if (!next) {
      update.mutate({ requested: false });
      return;
    }
    const window = cart.technicianStartAt && cart.technicianEndAt
      ? { start: cart.technicianStartAt, end: cart.technicianEndAt }
      : suggestedWindow(firstItemStart);
    setStart(toLocalInput(window.start));
    setEnd(toLocalInput(window.end));
    update.mutate({ requested: true, ...window });
  }

  function save(event: FormEvent) {
    event.preventDefault();
    const startIso = fromLocalInput(start);
    const endIso = fromLocalInput(end);
    if (!startIso || !endIso) return setFormError("اختر وقت بداية ونهاية صحيحين.");
    if (Date.parse(endIso) <= Date.parse(startIso)) return setFormError("يجب أن تكون نهاية الزيارة بعد بدايتها.");
    setFormError(undefined);
    update.mutate({ requested: true, start: startIso, end: endIso });
  }

  return (
    <section className="kt-panel tech-panel" aria-labelledby={`${switchId}-title`}>
      <header className="tech-panel__head">
        <span className="tech-panel__icon" aria-hidden="true"><WrenchIcon /></span>
        <div className="tech-panel__intro">
          <h2 className="kt-panel__title" id={`${switchId}-title`}>فني للتركيب والتشغيل</h2>
          <p className="kt-panel__text">
            يصل الفني في الموعد الذي تحدده ويساعدك في تجهيز الأدوات واستخدامها.
            {cart.technicianFee && <> الرسوم: <strong>{formatMoney(cart.technicianFee)}</strong></>}
          </p>
        </div>
        <button
          id={switchId}
          type="button"
          role="switch"
          aria-checked={requested}
          aria-label="طلب فني"
          className="tech-switch"
          disabled={update.isPending}
          onClick={() => toggle(!requested)}
        >
          <span className="tech-switch__thumb" />
        </button>
      </header>

      {requested && (
        <form className="tech-panel__form" onSubmit={save} noValidate>
          <DateTimePicker label="بداية الزيارة" value={start} onChange={setStart} />
          <DateTimePicker label="نهاية الزيارة" value={end} min={start} onChange={setEnd} />
          <button className="kt-btn kt-btn--outline" type="submit" disabled={update.isPending || saved}>
            {update.isPending ? "جارٍ الحفظ..." : saved ? "تم حفظ الموعد" : "حفظ الموعد"}
          </button>
        </form>
      )}

      {(formError || update.isError) && (
        <p className="kt-alert" role="alert">{formError ?? "تعذر تحديث طلب الفني. حاول مرة أخرى."}</p>
      )}
    </section>
  );
}
