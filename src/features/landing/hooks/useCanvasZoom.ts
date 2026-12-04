import { useLayoutEffect, type RefObject } from "react";

const CANVAS_WIDTH = 1440;
export const REFLOW_BREAKPOINT = 1024;

export function useCanvasZoom(canvasRef: RefObject<HTMLElement | null>) {
  useLayoutEffect(() => {
    const canvas = canvasRef.current;
    const host = canvas?.parentElement;
    if (!canvas || !host) return;

    const apply = () => {
      const width = host.clientWidth;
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
