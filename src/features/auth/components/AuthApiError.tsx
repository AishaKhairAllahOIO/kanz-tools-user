import { useTranslation } from "react-i18next";
import { toApiError } from "../../../shared/api/axiosError";

interface AuthApiErrorProps {
  error: unknown;
  hideCodes?: readonly string[];
}

export function AuthApiError({ error, hideCodes = [] }: AuthApiErrorProps) {
  const { t } = useTranslation("auth");
  if (!error) return null;
  const { code } = toApiError(error);
  if (hideCodes.includes(code)) return null;
  return (
    <p className="auth-api-error" role="alert">
      {t(`errors.${code}`, { defaultValue: t("errors.UNKNOWN_ERROR") })}
    </p>
  );
}
