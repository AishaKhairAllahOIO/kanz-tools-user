import { useEffect, useId, useRef, useState } from "react";
import { FilterIcon } from "@shared/components/icons";
import { useTranslation } from "react-i18next";

export interface FilterOption {
  value: string;
  label: string;
}

interface CatalogFilterProps {
  groups: { key: string; title: string; options: FilterOption[]; value: string }[];
  onChange: (key: string, value: string) => void;
  onReset: () => void;
}

export function CatalogFilter({ groups, onChange, onReset }: CatalogFilterProps) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const panelId = useId();
  const activeCount = groups.filter((group) => group.value).length;

  useEffect(() => {
    if (!open) return;
    const close = (event: MouseEvent | KeyboardEvent) => {
      if (event instanceof KeyboardEvent) {
        if (event.key === "Escape") setOpen(false);
        return;
      }
      if (ref.current && !ref.current.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", close);
    };
  }, [open]);

  return (
    <div className="products-filter" ref={ref}>
      <button
        type="button"
        className={`products-filter__btn${open || activeCount ? " is-active" : ""}`}
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((value) => !value)}
      >
        <FilterIcon width={22} height={22} />
        <span>{t("catalog:filters.button")}</span>
        {activeCount > 0 && <b className="products-filter__count">{activeCount}</b>}
      </button>
      {open && (
        <div className="products-filter__panel" id={panelId} role="dialog" aria-label={t("catalog:filters.button")}>
          {groups.map((group) => (
            <fieldset className="products-filter__group" key={group.key}>
              <legend>{group.title}</legend>
              <div className="products-filter__options">
                {[{ value: "", label: t("catalog:filters.all") }, ...group.options].map((option) => (
                  <button
                    key={option.value || "all"}
                    type="button"
                    className={`products-filter__chip${group.value === option.value ? " is-selected" : ""}`}
                    aria-pressed={group.value === option.value}
                    onClick={() => onChange(group.key, option.value)}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </fieldset>
          ))}
          <button type="button" className="products-filter__reset" disabled={activeCount === 0} onClick={onReset}>
            {t("catalog:filters.reset")}
          </button>
        </div>
      )}
    </div>
  );
}
