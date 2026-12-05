import { useEffect, useRef, type RefObject } from "react";
import { useCartDragStore } from "../store/cartDrag.store";

const HOLD_MS = 350;
const MOVE_TOLERANCE = 10;
const GHOST_SIZE = 96;

interface TouchDragOptions {
  /** Called when the user drops on the cart zone; absent = card is not draggable. */
  onDrop?: () => void;
  label: string;
}

/**
 * Touch drag & drop: long-press a card, drag it (its photo follows the finger) onto the cart drop zone.
 * Mouse drag stays on the native HTML5 events; this only reacts to `pointerType === "touch"`.
 */
export function useTouchCartDrag(ref: RefObject<HTMLElement | null>, { onDrop, label }: TouchDragOptions) {
  const optionsRef = useRef({ onDrop, label });
  useEffect(() => { optionsRef.current = { onDrop, label }; });
  const enabled = Boolean(onDrop);

  useEffect(() => {
    const el = ref.current;
    if (!el || !enabled) return;

    let timer = 0;
    let ghost: HTMLDivElement | null = null;
    let dragging = false;
    let startX = 0;
    let startY = 0;

    const zoneAt = (x: number, y: number) => document.elementFromPoint(x, y)?.closest(".kt-dropzone") ?? null;
    const place = (x: number, y: number) => {
      if (ghost) ghost.style.transform = `translate(${x - GHOST_SIZE / 2}px, ${y - GHOST_SIZE / 2}px)`;
    };
    const cleanup = () => {
      window.clearTimeout(timer);
      ghost?.remove();
      ghost = null;
      if (dragging) useCartDragStore.getState().end();
      dragging = false;
      el.classList.remove("kt-card--dragging");
    };

    const begin = (x: number, y: number) => {
      const photo = el.querySelector<HTMLImageElement>(".kt-card__photo");
      ghost = document.createElement("div");
      ghost.className = "kt-drag-ghost kt-drag-ghost--touch";
      ghost.style.width = `${GHOST_SIZE}px`;
      ghost.style.height = `${GHOST_SIZE}px`;
      if (photo) {
        const img = document.createElement("img");
        img.src = photo.currentSrc || photo.src;
        img.alt = "";
        ghost.appendChild(img);
      }
      document.body.appendChild(ghost);
      place(x, y);
      dragging = true;
      el.classList.add("kt-card--dragging");
      navigator.vibrate?.(20);
      const { label: itemLabel, onDrop: run } = optionsRef.current;
      useCartDragStore.getState().start({ label: itemLabel, run: () => run?.() });
    };

    const onPointerDown = (event: PointerEvent) => {
      if (event.pointerType !== "touch" || (event.target as HTMLElement).closest("a, button")) return;
      startX = event.clientX;
      startY = event.clientY;
      timer = window.setTimeout(() => begin(startX, startY), HOLD_MS);
    };
    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType !== "touch") return;
      if (!dragging) {
        if (Math.hypot(event.clientX - startX, event.clientY - startY) > MOVE_TOLERANCE) window.clearTimeout(timer);
        return;
      }
      place(event.clientX, event.clientY);
      useCartDragStore.getState().setHover(Boolean(zoneAt(event.clientX, event.clientY)));
    };
    const onPointerUp = (event: PointerEvent) => {
      if (event.pointerType !== "touch") return;
      if (dragging && zoneAt(event.clientX, event.clientY)) useCartDragStore.getState().item?.run();
      cleanup();
    };
    // Once dragging, stop the page from scrolling under the finger.
    const onTouchMove = (event: TouchEvent) => { if (dragging) event.preventDefault(); };
    const onContextMenu = (event: Event) => { if (dragging || timer) event.preventDefault(); };

    el.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
    window.addEventListener("pointercancel", cleanup);
    el.addEventListener("touchmove", onTouchMove, { passive: false });
    el.addEventListener("contextmenu", onContextMenu);
    return () => {
      cleanup();
      el.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", cleanup);
      el.removeEventListener("touchmove", onTouchMove);
      el.removeEventListener("contextmenu", onContextMenu);
    };
  }, [ref, enabled]);
}
