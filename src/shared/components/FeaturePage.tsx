import type { PropsWithChildren } from "react";
import type { BreadcrumbItem } from "./Breadcrumbs";
import { Breadcrumbs } from "./Breadcrumbs";
import { useDocumentTitle } from "../hooks/useDocumentTitle";

interface FeaturePageProps extends PropsWithChildren {
  title: string;
  description?: string;
  backTo?: string;
  backLabel?: string;
  breadcrumbs?: BreadcrumbItem[];
}

export function FeaturePage({
  title,
  breadcrumbs,
  children,
}: FeaturePageProps) {
  useDocumentTitle(title);

  return (
    <main className="feature-page">
      {breadcrumbs && <Breadcrumbs items={breadcrumbs} currentLabel={title} />}
      {children}
    </main>
  );
}
