import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Link } from "react-router";
import { BANNERS_CONTENT, type BannerSegment } from "@features/landing/utils/landing.content";
import { PRODUCT_PATHS } from "@features/catalog/products/routes/products.paths";
import toolsPhoto from "@assets/landing/hero/tools.webp";
import sparks from "@assets/landing/banners/banner-sparks.webp";
import grinder from "@assets/landing/banners/banner-grinder.webp";
import jigsaw from "@assets/landing/banners/banner-jigsaw.webp";
import drillTop from "@assets/landing/banners/banner-drill-top.webp";
import hammerBottom from "@assets/landing/banners/banner-hammer-bottom.webp";
import shapeA from "@assets/landing/banners/banner-shape-a.svg";
import shapeB from "@assets/landing/banners/banner-shape-b.svg";
import logo from "@assets/landing/banners/banner-logo.svg";

const SPEED_MS = 26;
const START_DELAY_MS = 350;

const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const length = (segments: readonly BannerSegment[]) => segments.reduce((sum, segment) => sum + segment.text.length, 0);

function useTypewriter(total: number) {
  const ref = useRef<HTMLElement>(null);
  const [started, setStarted] = useState(false);
  const [count, setCount] = useState(() => (prefersReducedMotion() || !("IntersectionObserver" in window) ? total : 0));

  useEffect(() => {
    const element = ref.current;
    if (!element || count >= total) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        setStarted(true);
        observer.disconnect();
      },
      { threshold: 0.4 },
    );
    observer.observe(element);
    return () => observer.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!started || count >= total) return;
    const timer = window.setTimeout(() => setCount((value) => value + 1), count === 0 ? START_DELAY_MS : SPEED_MS);
    return () => window.clearTimeout(timer);
  }, [started, count, total]);

  return { ref, count, done: count >= total };
}

interface TypedProps {
  segments: readonly BannerSegment[];
  offset: number;
  count: number;
  done: boolean;
  isLast?: boolean;
}

function Typed({ segments, offset, count, done, isLast = false, className, style }: TypedProps & { className: string; style: CSSProperties }) {
  const total = length(segments);
  const typedHere = Math.min(Math.max(count - offset, 0), total);
  const caretHere = done ? isLast : count >= offset && typedHere < total;
  const starts = segments.map((_, index) => length(segments.slice(0, index)));
  const firstOpen = segments.findIndex((segment, index) => typedHere - starts[index] < segment.text.length);
  const caretIndex = firstOpen === -1 ? segments.length - 1 : firstOpen;

  return (
    <p className={`kt-b kt-bt ${className}`} style={style} dir="auto" aria-label={segments.map((segment) => segment.text).join("")}>
      {segments.map((segment, index) => {
        const typed = Math.min(Math.max(typedHere - starts[index], 0), segment.text.length);
        const rest = segment.text.slice(typed);
        const caret = caretHere && index === caretIndex;
        return (
          <span key={index} className={segment.tone ? `kt-tone-${segment.tone}` : undefined} aria-hidden="true">
            {segment.text.slice(0, typed)}
            <span className={`kt-type-rest${caret ? " kt-type-caret" : ""}${done ? " is-done" : ""}`}>{rest}</span>
          </span>
        );
      })}
    </p>
  );
}

const box = (x: number, y: number, w?: number, h?: number) =>
  ({ "--x": x, "--y": y, ...(w ? { "--w": w } : {}), ...(h ? { "--h": h } : {}) }) as CSSProperties;
const text = (right: number, centerY: number, size: number) =>
  ({ "--x": right, "--y": centerY, "--fs": size }) as CSSProperties;

function BookButton({ x, y }: { x: number; y: number }) {
  return (
    <Link to={PRODUCT_PATHS.list} className="kt-b kt-banner__cta" style={box(x, y, 206, 44)} dir="auto">
      {BANNERS_CONTENT.cta}
    </Link>
  );
}

function RentBanner() {
  const { rent } = BANNERS_CONTENT;
  const sequence = [rent.title, rent.subtitle, rent.discount];
  const total = sequence.reduce((sum, segments) => sum + length(segments), 0);
  const { ref, count, done } = useTypewriter(total);
  const offsets = [0, length(rent.title), length(rent.title) + length(rent.subtitle)];

  return (
    <section ref={ref} className="kt-banner kt-banner--rent" data-typed={done || undefined} data-reveal aria-label={BANNERS_CONTENT.cta}>
      <div className="kt-banner__stage">
        <div className="kt-b kt-b--blend" style={box(837, -186, 494.852, 531.841)}>
          <img className="kt-banner__sparks kt-banner__sparks--tilt" src={sparks} alt="" loading="lazy" decoding="async" />
        </div>
        <div className="kt-b kt-b--blend" style={box(0, -108, 300, 375)}>
          <img className="kt-banner__sparks" src={sparks} alt="" loading="lazy" decoding="async" />
        </div>
        <div className="kt-b kt-b--center" style={box(-3, 119, 198.053, 106.392)}>
          <img className="kt-banner__tool kt-banner__tool--grinder" src={grinder} alt="" loading="lazy" decoding="async" />
        </div>
        <div className="kt-b kt-b--center" style={box(109, -26, 186.991, 164.171)}>
          <img className="kt-banner__tool kt-banner__tool--jigsaw" src={jigsaw} alt="" loading="lazy" decoding="async" />
        </div>

        <Typed segments={rent.title} offset={offsets[0]} count={count} done={done} className="kt-bt--title" style={text(1133, 41, 40)} />
        <Typed segments={rent.subtitle} offset={offsets[1]} count={count} done={done} className="kt-bt--sub" style={text(1133, 91, 24)} />
        <Typed segments={rent.discount} offset={offsets[2]} count={count} done={done} isLast className="kt-bt--discount" style={text(504, 120, 128)} />
        <BookButton x={927} y={159} />
      </div>

      <div className="kt-banner__over" aria-hidden="true">
        <div className="kt-b kt-b--center" style={box(246.5, -98, 258.738, 265.576)}>
          <img className="kt-banner__tool kt-banner__tool--drill" src={drillTop} alt="" loading="lazy" decoding="async" />
        </div>
        <div className="kt-b kt-b--center" style={box(220.5, 168, 283.655, 191.236)}>
          <img className="kt-banner__tool kt-banner__tool--hammer" src={hammerBottom} alt="" loading="lazy" decoding="async" />
        </div>
      </div>
    </section>
  );
}

function ToolsBanner() {
  const { tools } = BANNERS_CONTENT;
  const parts = [tools.tagline, ...tools.titleLines, tools.subtitle];
  const offsets = parts.map((_, index) => parts.slice(0, index).reduce((sum, segments) => sum + length(segments), 0));
  const total = parts.reduce((sum, segments) => sum + length(segments), 0);
  const { ref, count, done } = useTypewriter(total);

  return (
    <section ref={ref} className="kt-banner kt-banner--tools" data-typed={done || undefined} data-reveal aria-label={BANNERS_CONTENT.cta}>
      <div className="kt-banner__stage">
        <div className="kt-b kt-b--shape" style={box(-21, -53, 538.5, 481)}>
          <img src={shapeA} alt="" loading="lazy" decoding="async" />
        </div>
        <div className="kt-b kt-b--shape" style={box(-103, -53, 538.5, 481)}>
          <img src={shapeB} alt="" loading="lazy" decoding="async" />
        </div>
        <div className="kt-b kt-b--center" style={box(-163, 45, 627, 418)}>
          <img className="kt-banner__photo" src={toolsPhoto} alt="" loading="lazy" decoding="async" />
        </div>

        <span className="kt-b kt-banner__rule" style={box(973, 22, 1, 53)} aria-hidden="true" />
        <img className="kt-b kt-banner__logo" style={box(1050, 18.63, 78, 59.53)} src={logo} alt="" loading="lazy" decoding="async" />

        <Typed segments={tools.tagline} offset={offsets[0]} count={count} done={done} className="kt-bt--tagline" style={text(952, 47.5, 20)} />
        <Typed segments={tools.titleLines[0]} offset={offsets[1]} count={count} done={done} className="kt-bt--title2" style={text(1128, 125.5, 36)} />
        <Typed segments={tools.titleLines[1]} offset={offsets[2]} count={count} done={done} className="kt-bt--title2" style={text(1128, 172.5, 36)} />
        <Typed segments={tools.subtitle} offset={offsets[3]} count={count} done={done} isLast className="kt-bt--lead" style={text(1128, 222.5, 20)} />
        <BookButton x={927} y={287} />
      </div>
    </section>
  );
}

export function PromoBanner({ variant }: { variant: "rent" | "tools" }) {
  return variant === "rent" ? <RentBanner /> : <ToolsBanner />;
}
