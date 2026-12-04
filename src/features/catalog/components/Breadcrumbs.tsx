import { Link } from "react-router";
import { BackButton } from "@shared/components/FeaturePage";
import { useTranslation } from "react-i18next";

export interface Crumb {
  label: string;
  to?: string;
}

/** Top bar of the detail pages: breadcrumb trail at the start, back button at the end. */
export function DetailTopBar({ crumbs, backTo }: { crumbs: Crumb[]; backTo: string }) {
  const { t } = useTranslation();
  return (
    <div className="pd-topbar">
      <nav className="pd-crumbs" aria-label={t("catalog:detail.breadcrumb")}>
        <ol>
          {crumbs.map((crumb, index) => (
            <li key={`${crumb.label}-${index}`}>
              {crumb.to ? <Link to={crumb.to}>{crumb.label}</Link> : <span aria-current="page">{crumb.label}</span>}
            </li>
          ))}
        </ol>
      </nav>
      <BackButton fallback={backTo} />
    </div>
  );
}
