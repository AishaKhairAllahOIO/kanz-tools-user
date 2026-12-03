import { useLayoutEffect, type RefObject } from "react";

const CANVAS_WIDTH = 1440;
/** Below this width the sections reflow instead of scaling (see app/styles/landing/responsive.css). */
export const REFLOW_BREAKPOINT = 1024;

/**
 * Between REFLOW_BREAKPOINT and the 1440px design width the Figma canvas is scaled to
 * the available width, so the composition stays identical to the design.
 */
export function useCanvasZoom(canvasRef: RefObject<HTMLElement | null>) {
  useLayoutEffect(() => {
    const canvas = canvasRef.current;
    const host = canvas?.parentElement;
    if (!canvas || !host) return;

    const apply = () => {
      const width = host.clientWidth;
      // The reflow CSS switches on the viewport width (media query), so zoom must follow the same rule.
      const scale = width < CANVAS_WIDTH && window.innerWidth >= REFLOW_BREAKPOINT ? width / CANVAS_WIDTH : 1;
      if (scale === 1) canvas.style.removeProperty("zoom");
      else canvas.style.setProperty("zoom", String(scale));
    };

    apply();
    const observer = new ResizeObserver(apply);
    observer.observe(host);
    window.addEventListener("resize", apply);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", apply);
    };
  }, [canvasRef]);
}
