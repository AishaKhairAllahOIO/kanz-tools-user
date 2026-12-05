import { useCallback, useEffect, useRef } from "react";

/**
 * Soft "fog" on the edges of a scrollable list: the top/bottom edge fades out only while more content is hidden there,
 * so people can tell the list scrolls. Sets --fog-top / --fog-bottom on the element (see .kt-fog in account.css).
 */
export function useScrollFog<T extends HTMLElement>(deps: ReadonlyArray<unknown> = []) {
  const ref = useRef<T>(null);

  const update = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    const top = el.scrollTop > 4;
    const bottom = el.scrollHeight - el.clientHeight - el.scrollTop > 4;
    el.style.setProperty("--fog-top", top ? "40px" : "0px");
    el.style.setProperty("--fog-bottom", bottom ? "48px" : "0px");
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    update();
    el.addEventListener("scroll", update, { passive: true });
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(update);
    observer?.observe(el);
    return () => {
      el.removeEventListener("scroll", update);
      observer?.disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [update, ...deps]);

  return ref;
}
