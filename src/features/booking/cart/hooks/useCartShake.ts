import { useEffect, useState } from "react";

const CART_ADDED_EVENT = "kt:cart-added";
const SHAKE_MS = 800;

/** Called by every add-to-cart path (buttons, drag & drop, detail pages) so the header cart reacts. */
export function announceCartAdded() {
  window.dispatchEvent(new Event(CART_ADDED_EVENT));
}

/** True for a short moment after something was added to the cart; drives the header cart shake. */
export function useCartShake(): boolean {
  const [shaking, setShaking] = useState(false);

  useEffect(() => {
    let timer: number | undefined;
    const onAdded = () => {
      setShaking(false);
      window.clearTimeout(timer);
      // restart the animation even when items are added back to back
      timer = window.setTimeout(() => {
        setShaking(true);
        timer = window.setTimeout(() => setShaking(false), SHAKE_MS);
      }, 20);
    };
    window.addEventListener(CART_ADDED_EVENT, onAdded);
    return () => {
      window.removeEventListener(CART_ADDED_EVENT, onAdded);
      window.clearTimeout(timer);
    };
  }, []);

  return shaking;
}
