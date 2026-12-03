import { useLayoutEffect, type RefObject } from "react";

const TARGETS = "[data-reveal], [data-reveal-group]";

/**
 * Scroll-reveal for the landing page (no animation library).
 *
 *  - `data-reveal`        → the element itself fades in and rises.
 *  - `data-reveal-group`  → its direct children do, staggered 0.1s apart (see motion.css).
 *
 * Elements are only hidden once this hook has run (`data-motion` on the root), so with
 * `prefers-reduced-motion`, no IntersectionObserver, or no JS, everything simply stays visible.
 */
export function useScrollReveal(rootRef: RefObject<HTMLElement | null>) {
  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced || !("IntersectionObserver" in window)) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          // Scrolled past before it could animate (fast scroll / restored position): just show it.
          const passed = entry.boundingClientRect.bottom < 0;
          if (!entry.isIntersecting && !passed) continue;
          entry.target.classList.add("is-in");
          observer.unobserve(entry.target);
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.1 },
    );

    root.dataset.motion = "ready";
    root.querySelectorAll(TARGETS).forEach((element) => observer.observe(element));

    // Sections that remount later (hot reload, conditional content) would otherwise stay hidden:
    // pick up any reveal target added after the first pass.
    const mutations = new MutationObserver((records) => {
      for (const record of records) {
        record.addedNodes.forEach((node) => {
          if (!(node instanceof Element)) return;
          if (node.matches(TARGETS)) observer.observe(node);
          node.querySelectorAll(TARGETS).forEach((element) => observer.observe(element));
        });
      }
    });
    mutations.observe(root, { childList: true, subtree: true });

    return () => {
      mutations.disconnect();
      observer.disconnect();
      delete root.dataset.motion;
      root.querySelectorAll(".is-in").forEach((element) => element.classList.remove("is-in"));
    };
  }, [rootRef]);
}
