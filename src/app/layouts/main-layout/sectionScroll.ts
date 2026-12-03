import { useEffect, useState } from "react";

export const LANDING_SECTIONS = {
  home: "landing-home",
  packages: "landing-packages",
  catalog: "landing-products",
  about: "landing-about",
} as const;
export type LandingSection = keyof typeof LANDING_SECTIONS;

const ORDER: LandingSection[] = ["home", "packages", "catalog", "about"];

function scroller(): HTMLElement | null {
  return document.querySelector<HTMLElement>(".app-main");
}

/** Y of the line below the fixed header, in viewport pixels. */
function topLine(main: HTMLElement): number {
  const header = document.querySelector<HTMLElement>(".kt-header");
  return Math.max(header?.getBoundingClientRect().bottom ?? 0, main.getBoundingClientRect().top);
}

/** Scrolls the app's scroll container so the section starts right under the header. Returns false until it exists. */
export function scrollToSection(id: string, smooth = true): boolean {
  const main = scroller();
  if (!main) return false;
  const behavior: ScrollBehavior = smooth && !window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "smooth" : "auto";
  if (id === LANDING_SECTIONS.home) {
    main.scrollTo({ top: 0, behavior });
    return true;
  }
  const el = document.getElementById(id);
  if (!el) return false;
  main.scrollTo({ top: main.scrollTop + el.getBoundingClientRect().top - topLine(main), behavior });
  return true;
}

/** Which landing section the reader is in: the last one whose top has passed the header. */
export function useActiveLandingSection(enabled: boolean): LandingSection | null {
  const [active, setActive] = useState<LandingSection | null>("home");

  useEffect(() => {
    if (!enabled) return;
    const main = scroller();
    if (!main) return;
    let frame = 0;

    const measure = () => {
      frame = 0;
      const line = topLine(main) + 80;
      let current: LandingSection = "home";
      for (const key of ORDER) {
        const el = document.getElementById(LANDING_SECTIONS[key]);
        if (el && el.getBoundingClientRect().top <= line) current = key;
      }
      if (main.scrollTop + main.clientHeight >= main.scrollHeight - 4 && document.getElementById(LANDING_SECTIONS.about)) {
        current = "about";
      }
      setActive(current);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };

    measure();
    main.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      main.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [enabled]);

  return enabled ? active : null;
}

/** After navigation to "/#section" (from any page), waits for the section to mount and scrolls to it. */
export function useHashScroll(pathname: string, hash: string, key: string) {
  useEffect(() => {
    if (!hash) return;
    const id = decodeURIComponent(hash.slice(1));
    let frame = 0;
    let tries = 0;
    const attempt = () => {
      if (scrollToSection(id) || ++tries > 60) return;
      frame = requestAnimationFrame(attempt);
    };
    frame = requestAnimationFrame(attempt);
    return () => cancelAnimationFrame(frame);
  }, [pathname, hash, key]);
}
