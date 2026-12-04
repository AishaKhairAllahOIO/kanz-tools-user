
import { useTranslation } from "react-i18next";interface RetryStateProps {
  message: string;
  onRetry: () => void;
}

export function RetryState({ message, onRetry }: RetryStateProps) {
  const { t } = useTranslation();
  return (
    <div className="feature-error-row" role="alert">
      <p>{message}</p>
      <button className="feature-button-secondary" type="button" onClick={onRetry}>{t("common:retry")}</button>
    </div>
  );
}
