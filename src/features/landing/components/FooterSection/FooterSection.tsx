import { Link, useNavigate } from "react-router";
import { useSession } from "../../../core/session/useSession";
import { useLogout } from "../../../auth/hooks/useLogout";
import { FAVORITES_PATHS } from "../../../favorites/.routes/favorites.paths";
import { INFO_PATHS } from "../../../info/.routes/info.paths";
import { FOOTER_CONTENT } from "../../content/landing.content";
import { AUTH_PATHS } from "../../../auth/.routes/auth.paths";
import { PACKAGE_PATHS } from "../../../core/packages/.routes/packages.paths";
import { PRODUCT_PATHS } from "../../../products/.routes/products.paths";
import { PROFILE_PATHS } from "../../../profile/.routes/profile.paths";
import logo from "../../../../assets/shared/kanz-logo.svg";
import mailIcon from "../../../../assets/landing/footer/mail.svg";
import phoneIcon from "../../../../assets/landing/footer/phone.svg";
import pinIcon from "../../../../assets/landing/footer/map-pin.svg";
import linkedinIcon from "../../../../assets/landing/footer/linkedin.svg";
import facebookIcon from "../../../../assets/landing/footer/facebook.svg";
import instagramIcon from "../../../../assets/landing/footer/instagram.svg";

/** Where each footer label leads; labels without a destination stay plain text. */
const FOOTER_TARGETS: Record<string, string> = {
  "الأسئلة الشائعة": "/#landing-faq",
  "تسجيل الدخول": AUTH_PATHS.login,
  "إنشاء حساب": AUTH_PATHS.register,
  "مركز المساعدة": INFO_PATHS.help,
  "سياسة الخصوصية": INFO_PATHS.privacy,
  "الشروط والأحكام": INFO_PATHS.terms,
  "سياسة الإلغاء والاسترداد": INFO_PATHS.refund,
  "طلباتي": `${PROFILE_PATHS.account}?tab=orders`,
  "أدواتي": `${PROFILE_PATHS.account}?tab=tools`,
  "مفضلاتي": FAVORITES_PATHS.list,
  "عناويني": PROFILE_PATHS.addresses,
  "السباكة": PRODUCT_PATHS.list,
  "الكهرباء": PRODUCT_PATHS.list,
  "الدهان": PRODUCT_PATHS.list,
  "النجارة": PRODUCT_PATHS.list,
  "التنظيف": PRODUCT_PATHS.list,
  "صيانة الأجهزة": PRODUCT_PATHS.list,
  "الرئيسية": "/#landing-home",
  "خدماتنا": PRODUCT_PATHS.list,
  "من نحن": "/#landing-about",
  "الباقات": PACKAGE_PATHS.list,
  "المنتجات": PRODUCT_PATHS.list,
};

const LOGOUT_LABEL = "تسجيل الخروج";

/** Every footer entry is the same kind of link: orange on hover, nudged, underlined from the right. */
function FooterLink({ label, className, onLogout }: { label: string; className: string; onLogout: () => void }) {
  const text = label.trim();
  const linkClass = `${className} kt-footer__link--active`;
  if (text === LOGOUT_LABEL) {
    return <button type="button" className={`${linkClass} kt-footer__link--button`} onClick={onLogout} dir="auto">{label}</button>;
  }
  return <Link className={linkClass} to={FOOTER_TARGETS[text] ?? "/"} dir="auto">{label}</Link>;
}

/** "البريد الاكتروني:kanztools@gmail.com" → "kanztools@gmail.com" */
const afterColon = (text: string) => text.slice(text.indexOf(":") + 1).trim();

export function FooterSection() {
  const { help, account, services, quickLinks, brand, contact } = FOOTER_CONTENT;
  const session = useSession();
  const navigate = useNavigate();
  const logout = useLogout();
  const handleLogout = () => {
    if (!session) {
      navigate(AUTH_PATHS.login);
      return;
    }
    logout.mutate(undefined, { onSettled: () => navigate(AUTH_PATHS.login, { replace: true }) });
  };

  return (
    <footer id="landing-about" className="kt-footer">
      <div className="kt-footer__inner">
        <div className="kt-footer__columns">
          <nav className="kt-footer__col kt-footer__col--help">
            <h2 className="kt-footer__heading" dir="auto">{help.title}</h2>
            <ul className="kt-footer__list kt-footer__list--help">
              {help.links.map((link, i) => (
                <li key={link} className={`kt-footer__item kt-footer__item--help${i === 3 ? " kt-footer__item--fixed" : ""}`}>
                  <FooterLink label={link} className="kt-footer__link" onLogout={handleLogout} />
                </li>
              ))}
            </ul>
          </nav>

          <nav className="kt-footer__col kt-footer__col--account">
            <h2 className="kt-footer__heading" dir="auto">{account.title}</h2>
            <ul className="kt-footer__list kt-footer__list--account">
              {account.links.map((link) => (
                <li key={link} className="kt-footer__item kt-footer__item--account">
                  <FooterLink label={link} className="kt-footer__link" onLogout={handleLogout} />
                </li>
              ))}
            </ul>
          </nav>

          <nav className="kt-footer__col kt-footer__col--services">
            <h2 className="kt-footer__heading" dir="auto">{services.title}</h2>
            <ul className="kt-footer__list kt-footer__list--grid">
              {services.links.map((link) => (
                <li key={link} className="kt-footer__item kt-footer__item--grid">
                  <FooterLink label={link} className="kt-footer__link" onLogout={handleLogout} />
                </li>
              ))}
            </ul>
          </nav>

          <nav className="kt-footer__col kt-footer__col--quick">
            <h2 className="kt-footer__heading" dir="auto">{quickLinks.title}</h2>
            <ul className="kt-footer__list kt-footer__list--grid kt-footer__list--quick">
              {quickLinks.links.map((link) => (
                <li key={link} className="kt-footer__item kt-footer__item--grid">
                  <FooterLink label={link} className="kt-footer__link" onLogout={handleLogout} />
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <div className="kt-footer__brand">
          <div className="kt-footer__brand-head">
            <Link to="/" className="kt-footer__logo-link" aria-label={brand.name}>
              <img loading="lazy" decoding="async" className="kt-footer__logo" src={logo} alt="" />
            </Link>
            <p className="kt-footer__tagline" dir="auto">{brand.tagline}</p>
          </div>

          <div className="kt-footer__contact">
            <p className="kt-footer__contact-title" dir="auto">{contact.title}</p>
            <ul className="kt-footer__contact-list">
              <li className="kt-footer__contact-row kt-footer__contact-row--full">
                <a className="kt-footer__contact-text kt-footer__contact-link" href={`mailto:${afterColon(contact.email)}`} dir="auto">{contact.email}</a>
                <img loading="lazy" decoding="async" className="kt-footer__contact-icon" src={mailIcon} alt="" />
              </li>
              <li className="kt-footer__contact-row">
                <a className="kt-footer__contact-text kt-footer__contact-link" href={`tel:${afterColon(contact.phone)}`} dir="auto">{contact.phone}</a>
                <span className="kt-footer__phone-icon">
                  <img loading="lazy" decoding="async" src={phoneIcon} alt="" />
                </span>
              </li>
              <li className="kt-footer__contact-row kt-footer__contact-row--end">
                <span className="kt-footer__contact-text" dir="auto">{contact.address}</span>
                <img loading="lazy" decoding="async" className="kt-footer__contact-icon" src={pinIcon} alt="" />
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
            <button type="button" className="kt-footer__social-button" aria-label="Instagram">
              <img loading="lazy" decoding="async" src={instagramIcon} width={16} height={16} alt="" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
