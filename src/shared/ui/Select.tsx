import { Fragment, useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { t } from "@shared/i18n";

export interface SelectOption {
  value: string;
  label: string;
  description?: string;
  disabled?: boolean;
  /** Optional group heading shown above the first option of each group. */
  group?: string;
}

interface Props {
  label: string;
  value: string;
  options: SelectOption[];
  onChange: (value: string) => void;
  placeholder?: string;
  invalid?: boolean;
  describedBy?: string;
}

export function Select({ label, value, options, onChange, placeholder = t("common:select"), invalid, describedBy }: Props) {
  const id = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const selected = options.find((option) => option.value === value);

  useEffect(() => {
    if (!open) return;
    const onDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open]);

  useEffect(() => {
    if (open) listRef.current?.querySelector<HTMLElement>(`[data-index="${active}"]`)?.scrollIntoView({ block: "nearest" });
  }, [open, active]);

  function openList() {
    setActive(Math.max(0, options.findIndex((option) => option.value === value)));
    setOpen(true);
  }

  function choose(index: number) {
    const option = options[index];
    if (!option || option.disabled) return;
    onChange(option.value);
    setOpen(false);
  }

  function onKeyDown(event: KeyboardEvent) {
    if (!open) {
      if (["ArrowDown", "ArrowUp", "Enter", " "].includes(event.key)) {
        event.preventDefault();
        openList();
      }
      return;
    }
    const step = (direction: 1 | -1) => {
      let next = active;
      for (let i = 0; i < options.length; i += 1) {
        next = (next + direction + options.length) % options.length;
        if (!options[next].disabled) break;
      }
      setActive(next);
    };
    switch (event.key) {
      case "ArrowDown": event.preventDefault(); step(1); break;
      case "ArrowUp": event.preventDefault(); step(-1); break;
      case "Home": event.preventDefault(); setActive(0); break;
      case "End": event.preventDefault(); setActive(options.length - 1); break;
      case "Enter":
      case " ": event.preventDefault(); choose(active); break;
      case "Escape": event.preventDefault(); setOpen(false); break;
      case "Tab": setOpen(false); break;
    }
  }

  return (
    <div className="kt-select" ref={rootRef}>
      <button
        type="button"
        className={`kt-select__btn${open ? " is-open" : ""}${invalid ? " is-invalid" : ""}`}
        role="combobox"
        aria-label={label}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={`${id}-list`}
        aria-invalid={invalid || undefined}
        aria-describedby={describedBy}
        onClick={() => (open ? setOpen(false) : openList())}
        onKeyDown={onKeyDown}
      >
        <span className={`kt-select__value${selected ? "" : " is-empty"}`}>
          {selected ? selected.label : placeholder}
          {selected?.description && <small>{selected.description}</small>}
        </span>
        <svg className="kt-select__chev" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>
      {open && (
        <div className="kt-select__list" id={`${id}-list`} role="listbox" aria-label={label} ref={listRef}>
          {options.map((option, index) => (
            <Fragment key={option.value}>
              {option.group && option.group !== options[index - 1]?.group && <div className="kt-select__group" role="presentation">{option.group}</div>}
            <div
              role="option"
              data-index={index}
              aria-selected={option.value === value}
              aria-disabled={option.disabled || undefined}
              className={`kt-select__opt${option.value === value ? " is-selected" : ""}${index === active ? " is-active" : ""}${option.disabled ? " is-disabled" : ""}`}
              onPointerEnter={() => !option.disabled && setActive(index)}
              onClick={() => choose(index)}
            >
              <span>{option.label}</span>
              {option.description && <small>{option.description}</small>}
            </div>
            </Fragment>
          ))}
        </div>
      )}
    </div>
  );
}
