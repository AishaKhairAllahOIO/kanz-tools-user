import { Link } from "react-router";
import { useTranslation } from "react-i18next";
import { FeaturePage } from "@shared/components/FeaturePage";
import { INFO_PATHS } from "../routes/info.paths";

interface Section { title: string; body: string[] }
type InfoPageId = "help" | "privacy" | "terms" | "refund";

function InfoPage({ page }: { page: InfoPageId }) {
  const { t } = useTranslation("info");
  const sections = t(`${page}.sections`, { returnObjects: true }) as Section[];
  return (
    <FeaturePage title={t(`${page}.title`)} description={t(`${page}.intro`)}>
      <div className="info-sections">
        {sections.map((section) => (
          <section className="kt-panel info-card" key={section.title}>
            <h2 className="info-card__title">{section.title}</h2>
            {section.body.map((line) => <p key={line}>{line}</p>)}
          </section>
        ))}
        <nav className="info-links" aria-label={t("nav.label")}>
          <Link to={INFO_PATHS.help}>{t("nav.help")}</Link>
          <Link to={INFO_PATHS.privacy}>{t("nav.privacy")}</Link>
          <Link to={INFO_PATHS.terms}>{t("nav.terms")}</Link>
          <Link to={INFO_PATHS.refund}>{t("nav.refund")}</Link>
        </nav>
      </div>
    </FeaturePage>
  );
}

export const HelpPage = () => <InfoPage page="help" />;
export const PrivacyPage = () => <InfoPage page="privacy" />;
export const TermsPage = () => <InfoPage page="terms" />;
export const RefundPage = () => <InfoPage page="refund" />;
