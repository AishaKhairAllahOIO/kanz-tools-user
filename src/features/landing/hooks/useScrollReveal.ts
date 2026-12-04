import { useLayoutEffect, type RefObject } from "react";

const TARGETS = "[data-reveal], [data-reveal-group]";

export function useScrollReveal(rootRef: RefObject<HTMLElement | null>) {
  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced || !("IntersectionObserver" in window)) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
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
