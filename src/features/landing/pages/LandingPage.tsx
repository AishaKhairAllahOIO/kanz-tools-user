import { useRef } from "react";
import { useTranslation } from "react-i18next";
import { useDocumentTitle } from "../../../shared/hooks/useDocumentTitle";
import {
  FaqSection,
  FeaturesSection,
  FooterSection,
  HeroSection,
  PackagesSection,
  PopularToolsSection,
  PromoBanner,
  StepsSection,
  TestimonialsSection,
  WaveBackground,
} from "../components";
import { useCanvasZoom } from "../hooks/useCanvasZoom";
import { useScrollReveal } from "../hooks/useScrollReveal";

export function LandingPage() {
  const { t } = useTranslation("auth");
  useDocumentTitle(t("landing.pageTitle"));
  const pageRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLDivElement>(null);
  useCanvasZoom(canvasRef);
  useScrollReveal(pageRef);

  return (
    <main className="kt-scope kt-landing" ref={pageRef}>
      <div className="kt-landing__canvas" ref={canvasRef}>
        <WaveBackground />
        <HeroSection />
        <StepsSection />
        <PromoBanner variant="rent" />
        <PackagesSection />
        <PopularToolsSection />
        <PromoBanner variant="tools" />
        <TestimonialsSection />
        <FaqSection />
        <FeaturesSection />
        <FooterSection />
      </div>
    </main>
  );
}
