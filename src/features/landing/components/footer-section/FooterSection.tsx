import { useId, useState, useSyncExternalStore, type ReactNode } from "react";
import { Link, useNavigate } from "react-router";
import { useTranslation } from "react-i18next";
import { LazyConfirmDialog } from "@shared/ui/LazyConfirmDialog";
import { useSession } from "@features/auth";
import { useLogout } from "@features/auth";
import { INFO_PATHS } from "@features/info/routes/info.paths";
import { FOOTER_CONTENT, type FooterLinkItem } from "@features/landing/utils/landing.content";
import { AUTH_PATHS } from "@features/auth/routes/auth.paths";
import { PACKAGE_PATHS } from "@features/catalog/packages/routes/packages.paths";
import { PRODUCT_PATHS } from "@features/catalog/products/routes/products.paths";
import { PROFILE_PATHS } from "@features/profile/routes/profile.paths";
import logo from "@assets/icons/brand/kanz-logo.svg";
import mailIcon from "@assets/icons/landing-footer/mail.svg";
import phoneIcon from "@assets/icons/landing-footer/phone.svg";
import pinIcon from "@assets/icons/landing-footer/map-pin.svg";
import linkedinIcon from "@assets/icons/landing-footer/linkedin.svg";
import facebookIcon from "@assets/icons/landing-footer/facebook.svg";
import instagramIcon from "@assets/icons/landing-footer/instagram.svg";

const FOOTER_TARGETS: Record<string, string> = {
  faq: INFO_PATHS.faq,
  login: AUTH_PATHS.login,
  register: AUTH_PATHS.register,
  helpCenter: INFO_PATHS.help,
  privacy: INFO_PATHS.privacy,
  terms: INFO_PATHS.terms,
  refund: INFO_PATHS.refund,
  orders: `${PROFILE_PATHS.account}?tab=orders`,
  tools: `${PROFILE_PATHS.account}?tab=tools`,
  favorites: `${PROFILE_PATHS.account}?tab=favorites`,
  addresses: `${PROFILE_PATHS.account}?tab=addresses`,
  plumbing: PRODUCT_PATHS.list,
  electrical: PRODUCT_PATHS.list,
  painting: PRODUCT_PATHS.list,
  carpentry: PRODUCT_PATHS.list,
  cleaning: PRODUCT_PATHS.list,
  appliances: PRODUCT_PATHS.list,
  home: "/#landing-home",
  services: PRODUCT_PATHS.list,
  about: "/#landing-about",
  packages: PACKAGE_PATHS.list,
  products: PRODUCT_PATHS.list,
};

function FooterLink({ link, className, onLogout }: { link: FooterLinkItem; className: string; onLogout: () => void }) {
  const linkClass = `${className} kt-footer__link--active`;
  if (link.id === "logout") {
    return <button type="button" className={`${linkClass} kt-footer__link--button`} onClick={onLogout} dir="auto">{link.label}</button>;
  }
  return <Link className={linkClass} to={FOOTER_TARGETS[link.id] ?? "/"} dir="auto">{link.label}</Link>;
}

const PHONE_QUERY = "(max-width: 767px)";
const subscribePhone = (notify: () => void) => {
  const media = window.matchMedia(PHONE_QUERY);
  media.addEventListener("change", notify);
  return () => media.removeEventListener("change", notify);
};
const useIsPhone = () =>
  useSyncExternalStore(subscribePhone, () => window.matchMedia(PHONE_QUERY).matches, () => false);

/** A link group: plain heading on desktop, collapsible accordion section on phones. */
function FooterGroup({ className, title, children }: { className: string; title: string; children: ReactNode }) {
  const phone = useIsPhone();
  const [open, setOpen] = useState(false);
  const panelId = useId();

  if (!phone) {
    return (
      <nav className={className}>
        <h2 className="kt-footer__heading" dir="auto">{title}</h2>
        {children}
      </nav>
    );
  }
  return (
    <nav className={`${className} kt-footer__group${open ? " is-open" : ""}`}>
      <h2 className="kt-footer__heading" dir="auto">
        <button type="button" className="kt-footer__toggle" aria-expanded={open} aria-controls={panelId} onClick={() => setOpen((value) => !value)}>
          <span>{title}</span>
        </button>
      </h2>
      <div id={panelId} className="kt-footer__panel" hidden={!open}>{children}</div>
    </nav>
  );
}

const afterColon = (text: string) => text.slice(text.indexOf(":") + 1).trim();

export function FooterSection() {
  const { help, account, services, quickLinks, brand, contact } = FOOTER_CONTENT;
  const session = useSession();
  const navigate = useNavigate();
  const logout = useLogout();
  const { t } = useTranslation();
  const [confirmingLogout, setConfirmingLogout] = useState(false);
  const handleLogout = () => {
    if (!session) {
      navigate(AUTH_PATHS.login);
      return;
    }
    setConfirmingLogout(true);
  };

  return (
    <footer id="landing-about" className="kt-footer">
      <div className="kt-footer__inner">
        <div className="kt-footer__columns">
          <FooterGroup className="kt-footer__col kt-footer__col--help" title={help.title}>
            <ul className="kt-footer__list kt-footer__list--help">
              {help.links.map((link, i) => (
                <li key={link.id} className={`kt-footer__item kt-footer__item--help${i === 3 ? " kt-footer__item--fixed" : ""}`}>
                  <FooterLink link={link} className="kt-footer__link" onLogout={handleLogout} />
                </li>
              ))}
            </ul>
          </FooterGroup>

          <FooterGroup className="kt-footer__col kt-footer__col--account" title={account.title}>
            <ul className="kt-footer__list kt-footer__list--account">
              {account.links.filter((link) => (session ? link.id !== "login" && link.id !== "register" : link.id !== "logout")).map((link) => (
                <li key={link.id} className="kt-footer__item kt-footer__item--account">
                  <FooterLink link={link} className="kt-footer__link" onLogout={handleLogout} />
                </li>
              ))}
            </ul>
          </FooterGroup>

          <FooterGroup className="kt-footer__col kt-footer__col--services" title={services.title}>
            <ul className="kt-footer__list kt-footer__list--grid">
              {services.links.map((link) => (
                <li key={link.id} className="kt-footer__item kt-footer__item--grid">
                  <FooterLink link={link} className="kt-footer__link" onLogout={handleLogout} />
                </li>
              ))}
            </ul>
          </FooterGroup>

          <FooterGroup className="kt-footer__col kt-footer__col--quick" title={quickLinks.title}>
            <ul className="kt-footer__list kt-footer__list--grid kt-footer__list--quick">
              {quickLinks.links.map((link) => (
                <li key={link.id} className="kt-footer__item kt-footer__item--grid">
                  <FooterLink link={link} className="kt-footer__link" onLogout={handleLogout} />
                </li>
              ))}
            </ul>
          </FooterGroup>
        </div>

        <div className="kt-footer__brand">
          <div className="kt-footer__brand-head">
            <Link to="/" className="kt-footer__logo-link" aria-label={brand.name}>
              <img width={364} height={315} loading="lazy" decoding="async" className="kt-footer__logo" src={logo} alt="" />
            </Link>
            <p className="kt-footer__tagline" dir="auto">{brand.tagline}</p>
          </div>

          <div className="kt-footer__contact">
            <p className="kt-footer__contact-title" dir="auto">{contact.title}</p>
            <ul className="kt-footer__contact-list">
              <li className="kt-footer__contact-row kt-footer__contact-row--full">
                <a className="kt-footer__contact-text kt-footer__contact-link" href={`mailto:${afterColon(contact.email)}`} dir="auto">{contact.email}</a>
                <img width={18} height={18} loading="lazy" decoding="async" className="kt-footer__contact-icon" src={mailIcon} alt="" />
              </li>
              <li className="kt-footer__contact-row">
                <a className="kt-footer__contact-text kt-footer__contact-link" href={`tel:${afterColon(contact.phone)}`} dir="auto">{contact.phone}</a>
                <span className="kt-footer__phone-icon">
                  <img width={17} height={17} loading="lazy" decoding="async" src={phoneIcon} alt="" />
                </span>
              </li>
              <li className="kt-footer__contact-row kt-footer__contact-row--end">
                <a className="kt-footer__contact-text kt-footer__contact-link" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(contact.address)}`} target="_blank" rel="noopener noreferrer" dir="auto">{contact.address}</a>
                <img width={18} height={18} loading="lazy" decoding="async" className="kt-footer__contact-icon" src={pinIcon} alt="" />
              </li>
            </ul>
          </div>

          <div className="kt-footer__social">
            <button type="button" className="kt-footer__social-button" aria-label="LinkedIn">
              <img loading="lazy" decoding="async" src={linkedinIcon} width={16} height={16} alt="" />
            </button>
            <button type="button" className="kt-footer__social-button" aria-label="Facebook">
              <img loading="lazy" decoding="async" src={facebookIcon} width={16} height={16} alt="" />
            </button>
            <a
              className="kt-footer__social-button"
              href="https://www.instagram.com/kanztoolz?utm_source=qr&dmpr=cXk2d2ExMHR1MGdn"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
            >
              <img loading="lazy" decoding="async" src={instagramIcon} width={16} height={16} alt="" />
            </a>
          </div>
        </div>
      </div>
      <LazyConfirmDialog
        open={confirmingLogout}
        tone="danger"
        title={t("profile:hero.logoutConfirm.title")}
        description={t("profile:hero.logoutConfirm.description")}
        confirmLabel={t("profile:hero.logoutConfirm.confirm")}
        loading={logout.isPending}
        onCancel={() => setConfirmingLogout(false)}
        onConfirm={() => logout.mutate(undefined, { onSettled: () => { setConfirmingLogout(false); navigate(AUTH_PATHS.login, { replace: true }); } })}
      />
    </footer>
  );
}
