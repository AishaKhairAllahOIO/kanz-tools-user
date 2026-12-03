import { lazy, Suspense, useEffect, useLayoutEffect, useRef } from "react";
import { useCartDragStore } from "../../../features/booking/cart/dnd/cartDrag.store";
import { Outlet, useLocation } from "react-router";
import { LANDING_PATHS } from "../../../features/landing/.routes/landing.paths";
import { AppHeader } from "./AppHeader";
import { SiteFooter } from "./SiteFooter";
import { useHashScroll } from "./sectionScroll";
import { Toaster } from "../../../shared/toast/Toaster";

const loadDropZone = () => import("../../../features/booking/cart/dnd/CartDropZone");
const CartDropZone = lazy(loadDropZone);

const mainScrollPositions = new Map<string, number>();

export function MainLayout() {
  const location = useLocation();
  const mainRef = useRef<HTMLDivElement>(null);
  const lastPathname = useRef<string | null>(null);
  const dragging = useCartDragStore((state) => state.item !== null);
  const isLanding = location.pathname === LANDING_PATHS.home;

  useLayoutEffect(() => {
    const main = mainRef.current;
    if (!main) return;

    const locationKey = location.key;
    // A "/#section" link scrolls to its section itself; only reset when we arrive from another page.
    const samePage = lastPathname.current === location.pathname;
    lastPathname.current = location.pathname;
    if (!(location.hash && samePage)) main.scrollTop = location.hash ? 0 : (mainScrollPositions.get(locationKey) ?? 0);

    const saveScrollPosition = () => {
      mainScrollPositions.set(locationKey, main.scrollTop);
      if (mainScrollPositions.size > 50) {
        const oldestKey = mainScrollPositions.keys().next().value;
        if (oldestKey) mainScrollPositions.delete(oldestKey);
      }
    };

    main.addEventListener("scroll", saveScrollPosition, { passive: true });
    return () => {
      saveScrollPosition();
      main.removeEventListener("scroll", saveScrollPosition);
    };
  }, [location.key, location.pathname, location.hash]);

  useHashScroll(location.pathname, location.hash, location.key);

  // Fetch the drop-zone chunk up front so it appears the instant a drag starts.
  useEffect(() => {
    void loadDropZone();
  }, []);

  return (
    <div className={isLanding ? "app-layout app-layout--landing" : "app-layout"}>
      <AppHeader />
      <Toaster />
      {dragging && (
        <Suspense fallback={null}>
          <CartDropZone />
        </Suspense>
      )}
      <div className="app-main" ref={mainRef}>
        <Outlet />
        {!isLanding && <SiteFooter />}
      </div>
    </div>
  );
}