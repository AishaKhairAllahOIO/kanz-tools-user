import { useTranslation } from "react-i18next";
import { FeaturePage } from "@shared/components/FeaturePage";

interface Section { title: string; body: string[] }
type InfoPageId = "faq" | "help" | "privacy" | "terms" | "refund";

function InfoPage({ page }: { page: InfoPageId }) {
  const { t } = useTranslation("info");
  const sections = t(`${page}.sections`, { returnObjects: true }) as Section[];
  return (
    <FeaturePage title={t(`${page}.title`)} description={t(`${page}.intro`)}>
      <div className="info-main">
        {page === "faq" ? sections.map((section) => (
          <details className="kt-panel info-faq" key={section.title}>
            <summary className="info-faq__q">{section.title}</summary>
            {section.body.map((line) => <p className="info-faq__a" key={line}>{line}</p>)}
          </details>
        )) : sections.map((section, index) => (
          <section className="kt-panel info-card" key={section.title}>
            <span className="info-card__num" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
            <div className="info-card__body">
              <h2 className="info-card__title">{section.title}</h2>
              {section.body.map((line) => <p key={line}>{line}</p>)}
            </div>
          </section>
        ))}
        <aside className="info-contact" aria-label={t("contact.title")}>
          <div>
            <strong>{t("contact.title")}</strong>
            <span>{t("contact.hint")}</span>
          </div>
          <div className="info-contact__actions">
            <a className="kt-btn" href="mailto:kanztools@gmail.com">{t("contact.email")}</a>
            <a className="kt-btn kt-btn--outline" href="tel:0920039623" dir="ltr">0920039623</a>
          </div>
        </aside>
      </div>
    </FeaturePage>
  );
}

export const FaqPage = () => <InfoPage page="faq" />;
export const HelpPage = () => <InfoPage page="help" />;
export const PrivacyPage = () => <InfoPage page="privacy" />;
export const TermsPage = () => <InfoPage page="terms" />;
export const RefundPage = () => <InfoPage page="refund" />;
