import { useRef } from "react";
import { FooterSection } from "@features/landing";
import { useCanvasZoom } from "@features/landing";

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
