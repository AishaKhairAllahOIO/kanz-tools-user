import { useRef } from "react";
import { FooterSection } from "../../../features/landing/components/FooterSection/FooterSection";
import { useCanvasZoom } from "../../../features/landing/hooks/useCanvasZoom";

/** The landing page footer, reused on every inner page (scaled to fit like the landing canvas). */
export function SiteFooter() {
  const canvasRef = useRef<HTMLDivElement>(null);
  useCanvasZoom(canvasRef);

  return (
    <div className="kt-scope kt-site-footer">
      <div ref={canvasRef} className="kt-site-footer__canvas">
        <FooterSection />
      </div>
    </div>
  );
}
