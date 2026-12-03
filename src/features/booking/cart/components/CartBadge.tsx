import { useEffect, useRef, useState } from "react";
import { useCart } from "../hooks/useCart";
import { cartCount } from "../lib/cartCount";

/** Header counter. Absolutely positioned, so a changing count never shifts layout. */
export function CartBadge({ enabled }: { enabled: boolean }) {
  const { data } = useCart({ enabled });
  const count = enabled ? cartCount(data) : 0;
  const previous = useRef(count);
  const [pop, setPop] = useState(0);

  useEffect(() => {
    if (count !== previous.current) setPop((value) => value + 1);
    previous.current = count;
  }, [count]);

  if (count === 0) return null;
  return (
    <span key={pop} className={pop ? "kt-cart-badge kt-cart-badge--pop" : "kt-cart-badge"} role="img" aria-label={`${count} في السلة`}>
      {count > 99 ? "99+" : count}
    </span>
  );
}
