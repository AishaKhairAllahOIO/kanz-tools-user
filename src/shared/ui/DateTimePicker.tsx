import { useEffect, useId, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { t as translate } from "@shared/i18n";

const MONTHS = [translate("common:months.0"), translate("common:months.1"), translate("common:months.2"), translate("common:months.3"), translate("common:months.4"), translate("common:months.5"), translate("common:months.6"), translate("common:months.7"), translate("common:months.8"), translate("common:months.9"), translate("common:months.10"), translate("common:months.11")];
const WEEKDAYS = [translate("common:weekdays.0"), translate("common:weekdays.1"), translate("common:weekdays.2"), translate("common:weekdays.3"), translate("common:weekdays.4"), translate("common:weekdays.5"), translate("common:weekdays.6")];
const HOURS = Array.from({ length: 12 }, (_, i) => i + 1);
const MINUTES = Array.from({ length: 12 }, (_, i) => i * 5);

const pad = (n: number) => String(n).padStart(2, "0");
const toValue = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
const parse = (value: string) => {
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? null : d;
};
const sameDay = (a: Date, b: Date) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();

function format(d: Date | null) {
  if (!d) return translate("common:picker.placeholder");
  const hours = d.getHours() % 12 || 12;
  return `${d.getFullYear()}/${pad(d.getMonth() + 1)}/${pad(d.getDate())} — ${pad(hours)}:${pad(d.getMinutes())} ${d.getHours() < 12 ? translate("common:picker.am") : translate("common:picker.pm")}`;
}

interface TimeSelectProps {
  label: string;
  value: number;
  options: number[];
  onChange: (value: number) => void;
}

function TimeSelect({ label, value, options, onChange }: TimeSelectProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const selectedRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    selectedRef.current?.scrollIntoView({ block: "center" });
    const onDown = (event: PointerEvent) => {
      if (!ref.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.stopPropagation();
        setOpen(false);
      }
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey, true);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey, true);
    };
  }, [open]);

  return (
    <div className="kt-dtp__sel" ref={ref}>
      <button type="button" className="kt-dtp__sel-btn" aria-haspopup="listbox" aria-expanded={open} aria-label={label} onClick={() => setOpen((v) => !v)}>
        {pad(value)}
        <span aria-hidden="true">▾</span>
      </button>
      {open && (
        <div className="kt-dtp__sel-list" role="listbox" aria-label={label}>
          {options.map((option) => (
            <button
              key={option}
              ref={option === value ? selectedRef : undefined}
              type="button"
              role="option"
              aria-selected={option === value}
              className={option === value ? "is-selected" : ""}
              onClick={() => {
                onChange(option);
                setOpen(false);
              }}
            >
              {pad(option)}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

interface Props {
  label: string;
  value: string;
  onChange: (value: string) => void;
  min?: string;
}

export function DateTimePicker({ label, value, onChange, min }: Props) {
  const { t } = useTranslation();
  const current = parse(value);
  const minDate = min ? parse(min) : null;
  const rootRef = useRef<HTMLDivElement>(null);
  const labelId = useId();
  const [open, setOpen] = useState(false);
  const [view, setView] = useState(() => {
    const base = current ?? new Date();
    return new Date(base.getFullYear(), base.getMonth(), 1);
  });

  useEffect(() => {
    if (!open) return;
    const onDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const cells = useMemo(() => {
    const first = new Date(view.getFullYear(), view.getMonth(), 1);
    const offset = (first.getDay() + 1) % 7;
    return Array.from({ length: 42 }, (_, i) => new Date(view.getFullYear(), view.getMonth(), 1 - offset + i));
  }, [view]);

  const base = current ?? new Date(new Date().setHours(9, 0, 0, 0));
  const hour12 = base.getHours() % 12 || 12;
  const isPm = base.getHours() >= 12;

  const commit = (d: Date) => {
    if (minDate && d < minDate) d = new Date(minDate);
    onChange(toValue(d));
  };
  const pickDay = (day: Date) => {
    const next = new Date(day.getFullYear(), day.getMonth(), day.getDate(), base.getHours(), base.getMinutes());
    commit(next);
  };
  const setTime = (h12: number, minute: number, pm: boolean) => {
    const next = new Date(base);
    next.setHours((h12 % 12) + (pm ? 12 : 0), minute, 0, 0);
    commit(next);
  };
  const dayDisabled = (day: Date) =>
    Boolean(minDate && new Date(day.getFullYear(), day.getMonth(), day.getDate(), 23, 59) < minDate);

  return (
    <div className="kt-dtp" ref={rootRef}>
      <span className="kt-dtp__label" id={labelId}>{label}</span>
      <button
        type="button"
        className={`kt-dtp__trigger${open ? " is-open" : ""}${current ? "" : " is-empty"}`}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-labelledby={labelId}
        onClick={() => setOpen((v) => !v)}
      >
        <bdi>{format(current)}</bdi>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="3" y="5" width="18" height="16" rx="3" /><path d="M8 3v4M16 3v4M3 10h18" />
        </svg>
      </button>

      {open && (
        <div className="kt-dtp__pop" role="dialog" aria-label={label}>
          <div className="kt-dtp__cal">
            <div className="kt-dtp__nav">
              <button type="button" aria-label={t("common:picker.prevMonth")} onClick={() => setView(new Date(view.getFullYear(), view.getMonth() - 1, 1))}>→</button>
              <strong>{MONTHS[view.getMonth()]} {view.getFullYear()}</strong>
              <button type="button" aria-label={t("common:picker.nextMonth")} onClick={() => setView(new Date(view.getFullYear(), view.getMonth() + 1, 1))}>←</button>
            </div>
            <div className="kt-dtp__grid" role="grid">
              {WEEKDAYS.map((d) => <span key={d} className="kt-dtp__dow">{d}</span>)}
              {cells.map((day) => {
                const outside = day.getMonth() !== view.getMonth();
                const selected = current && sameDay(day, current);
                return (
                  <button
                    key={day.getTime()}
                    type="button"
                    className={`kt-dtp__day${outside ? " is-out" : ""}${selected ? " is-selected" : ""}${sameDay(day, new Date()) ? " is-today" : ""}`}
                    disabled={dayDisabled(day)}
                    aria-pressed={Boolean(selected)}
                    onClick={() => pickDay(day)}
                  >
                    {day.getDate()}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="kt-dtp__time">
            <span className="kt-dtp__time-label">{t("common:picker.time")}</span>
            <TimeSelect label={t("common:picker.hour")} value={hour12} options={HOURS} onChange={(h) => setTime(h, base.getMinutes(), isPm)} />
            <span aria-hidden="true">:</span>
            <TimeSelect label={t("common:picker.minute")} value={base.getMinutes() - (base.getMinutes() % 5)} options={MINUTES} onChange={(m) => setTime(hour12, m, isPm)} />
            <div className="kt-dtp__ampm" role="group" aria-label={t("common:picker.meridiem")}>
              <button type="button" aria-pressed={!isPm} className={!isPm ? "is-selected" : ""} onClick={() => setTime(hour12, base.getMinutes(), false)}>{t("common:picker.am")}</button>
              <button type="button" aria-pressed={isPm} className={isPm ? "is-selected" : ""} onClick={() => setTime(hour12, base.getMinutes(), true)}>{t("common:picker.pm")}</button>
            </div>
          </div>

          <div className="kt-dtp__foot">
            <button type="button" onClick={() => commit(new Date())}>{t("common:picker.now")}</button>
            <button type="button" className="kt-dtp__done" onClick={() => setOpen(false)}>{t("common:picker.done")}</button>
          </div>
        </div>
      )}
    </div>
  );
}
