import { ShoppingCart } from "@icon-park/react";
import { useTranslation } from "react-i18next";
import { Link, useLocation } from "react-router";
import { CART_PATHS } from "../../../features/booking/cart/.routes/cart.paths";
import { CHECKOUT_PATHS } from "../../../features/booking/checkout/.routes/checkout.paths";

export function FloatingCartLink() {
  const { t } = useTranslation("auth");
  const { pathname } = useLocation();

  if (pathname === CART_PATHS.cart || pathname.startsWith(CHECKOUT_PATHS.checkout)) return null;

  return (
    <Link className="floating-cart-link" to={CART_PATHS.cart} aria-label={t("layout.cart")}>
      <ShoppingCart />
    </Link>
  );
}
