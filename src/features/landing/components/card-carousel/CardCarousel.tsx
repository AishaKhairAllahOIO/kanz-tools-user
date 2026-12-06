import { useCallback, useEffect, useRef, type ReactNode } from "react";

type Props = { children: ReactNode; className?: string };

const MAX_SPEED = 900; // px per second at full edge hover
const EASE = 7; // higher = reaches speed / stops faster

/**
 * Horizontal card row. Touch screens swipe natively; with a mouse, hovering the left or right edge scrolls the row.
 * Speed eases in and out (time based), so the motion is smooth and independent of the screen refresh rate.
 * Scrolling is physical (left/right) so it behaves the same in RTL.
 */
export function CardCarousel({ children, className = "" }: Props) {
  const track = useRef<HTMLDivElement>(null);
  const frame = useRef(0);
  const target = useRef(0);
  const velocity = useRef(0);
  const last = useRef(0);
  const position = useRef(0);

  const loop = useCallback((now: number) => {
    const el = track.current;
    if (!el) return;
    const dt = Math.min((now - last.current) / 1000, 0.05);
    last.current = now;
    velocity.current += (target.current - velocity.current) * Math.min(1, EASE * dt);
    if (Math.abs(velocity.current) < 4 && target.current === 0) {
      velocity.current = 0;
      frame.current = 0;
      return;
    }
    const max = el.scrollWidth - el.clientWidth;
    const next = position.current + velocity.current * dt;
    position.current = Math.max(-max, Math.min(max, next));
    el.scrollLeft = position.current;
    frame.current = requestAnimationFrame(loop);
  }, []);

  const move = useCallback(
    (direction: -1 | 0 | 1) => {
      const el = track.current;
      if (!el) return;
      target.current = direction * MAX_SPEED;
      if (!frame.current) {
        position.current = el.scrollLeft;
        last.current = performance.now();
        frame.current = requestAnimationFrame(loop);
      }
    },
    [loop],
  );

  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  return (
    <div className="kt-carousel">
      <div ref={track} className={`kt-carousel__track ${className}`} data-reveal-group>
        {children}
      </div>
      <div className="kt-carousel__edge kt-carousel__edge--left" aria-hidden="true" onMouseEnter={() => move(-1)} onMouseLeave={() => move(0)} />
      <div className="kt-carousel__edge kt-carousel__edge--right" aria-hidden="true" onMouseEnter={() => move(1)} onMouseLeave={() => move(0)} />
    </div>
  );
}
