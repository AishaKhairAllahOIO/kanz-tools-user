import { useTranslation } from "react-i18next";
import { PlaceholderPage } from "./PlaceholderPage";

interface NotFoundPageProps {
  backTo: string;
  backLabel?: string;
}

export function NotFoundPage({ backTo, backLabel }: NotFoundPageProps) {
  const { t } = useTranslation();
  return (
    <PlaceholderPage
      title={t("layout:notFound.title")}
      description={t("layout:notFound.description")}
      backTo={backTo}
      backLabel={backLabel ?? t("layout:notFound.back")}
    />
  );
}
