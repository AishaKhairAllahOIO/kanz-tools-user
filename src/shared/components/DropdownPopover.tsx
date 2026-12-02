import { useEffect, useRef, type KeyboardEvent as ReactKeyboardEvent, type ReactNode } from "react";

interface DropdownPopoverProps {
  id: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  triggerLabel: string;
  panelLabel: string;
  role: "menu" | "dialog";
  trigger: ReactNode;
  children: ReactNode;
  triggerClassName?: string;
  panelClassName?: string;
}

export function DropdownPopover({
  id,
  open,
  onOpenChange,
  triggerLabel,
  panelLabel,
  role,
  trigger,
  children,
  triggerClassName = "",
  panelClassName = "",
}: DropdownPopoverProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const wasOpenRef = useRef(open);
  const restoreFocusRef = useRef(false);

  useEffect(() => {
    if (!open) return;

    function handlePointerDown(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) {
        onOpenChange(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        restoreFocusRef.current = true;
        onOpenChange(false);
      }
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, onOpenChange]);

  useEffect(() => {
    if (wasOpenRef.current && !open && restoreFocusRef.current) {
      triggerRef.current?.focus();
      restoreFocusRef.current = false;
    }
    wasOpenRef.current = open;
  }, [open, role]);

  useEffect(() => {
    if (!open || role !== "menu") return;

    const focusFrame = requestAnimationFrame(() => {
      rootRef.current
        ?.querySelector<HTMLElement>('[role="menuitem"]:not([aria-disabled="true"]):not(:disabled)')
        ?.focus();
    });
    return () => cancelAnimationFrame(focusFrame);
  }, [open, role]);

  function handlePanelKeyDown(event: ReactKeyboardEvent<HTMLDivElement>) {
    if (role !== "menu" || !["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) return;

    const items = Array.from(
      event.currentTarget.querySelectorAll<HTMLElement>(
        '[role="menuitem"]:not([aria-disabled="true"]):not(:disabled)',
      ),
    );
    if (items.length === 0) return;

    event.preventDefault();
    const currentIndex = items.indexOf(document.activeElement as HTMLElement);
    const nextIndex = event.key === "Home"
      ? 0
      : event.key === "End"
        ? items.length - 1
        : currentIndex < 0
          ? event.key === "ArrowDown" ? 0 : items.length - 1
          : (currentIndex + (event.key === "ArrowDown" ? 1 : -1) + items.length) % items.length;
    items[nextIndex]?.focus();
  }

  return (
    <div className="header-popover" ref={rootRef}>
      <button
        className={`app-header-icon header-popover-trigger ${triggerClassName}`}
        type="button"
        aria-label={triggerLabel}
        aria-haspopup={role}
        aria-expanded={open}
        aria-controls={id}
        onClick={() => onOpenChange(!open)}
        ref={triggerRef}
      >
        {trigger}
      </button>
      <div
        className={`header-popover-panel ${panelClassName}`}
        id={id}
        role={role}
        aria-label={panelLabel}
        aria-hidden={!open}
        inert={!open}
        data-open={open}
        onKeyDown={handlePanelKeyDown}
        onClickCapture={(event) => {
          if (role === "menu" && (event.target as HTMLElement).closest('[role="menuitem"]')) {
            restoreFocusRef.current = true;
          }
        }}
      >
        {children}
      </div>
    </div>
  );
}
