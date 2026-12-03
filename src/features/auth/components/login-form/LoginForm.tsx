import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { Link, useNavigate, useSearchParams } from "react-router";
import {
  authFieldDefinitions,
  loginSchema,
  toInternationalPhone,
  type LoginFormValues,
} from "../../schemas/auth.schema";
import { useLogin } from "../../hooks/useLogin";
import { authApi } from "../../api/auth.api";
import { applyServerErrors, goToOtp, useResetOnEdit } from "../../lib/authFlow";
import { toApiError } from "../../../../shared/api/axiosError";
import { Button } from "../../../../shared/ui/Button";
import { AuthApiError } from "../AuthApiError";
import { AuthPasswordInput } from "../AuthPasswordInput";
import { AuthPhoneInput } from "../AuthPhoneInput";
import { AUTH_PATHS } from "../../.routes/auth.paths";
import { AUTH_CONSTANTS } from "../../types/auth.types";
import { LANDING_PATHS } from "../../../landing/.routes/landing.paths";

const FIELDS = ["phone", "password"] as const;

function safeRedirect(value: string | null): string {
  return value?.startsWith("/") && !value.startsWith("//") ? value : LANDING_PATHS.home;
}

export function LoginForm() {
  const { t } = useTranslation("auth");
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const loginMutation = useLogin();
  const { register, handleSubmit, setError, getValues, watch, formState: { errors, isSubmitting } } =
    useForm<LoginFormValues>({ resolver: zodResolver(loginSchema) });

  useResetOnEdit(watch, loginMutation.reset);

  const onSubmit = handleSubmit(async (values) => {
    const phone = toInternationalPhone(values.phone);
    try {
      await loginMutation.mutateAsync({ ...values, phone });
      navigate(safeRedirect(searchParams.get("redirect")), { replace: true });
    } catch (caught) {
      const error = toApiError(caught);
      applyServerErrors(error, setError, { fields: FIELDS, byCode: { INVALID_CREDENTIALS: "password" } });
      if (error.code === "PHONE_NOT_VERIFIED") {
        let resendAvailableIn: number | undefined;
        try {
          resendAvailableIn = (
            await authApi.resendOtp({ phone, purpose: AUTH_CONSTANTS.purposes.register })
          ).resendAvailableIn;
        } catch {
          // The OTP screen offers a resend button once the cooldown ends.
        }
        goToOtp(navigate, { phone, purpose: AUTH_CONSTANTS.purposes.register, resendAvailableIn });
      }
    }
  });

  const errorText = (key: string | undefined) => (key ? t(key) : undefined);

  return (
    <form className="auth-form" onSubmit={onSubmit} noValidate>
      <AuthPhoneInput
        label={t("fields.phone")}
        inputMode="tel"
        autoComplete={authFieldDefinitions.phone.autoComplete}
        maxLength={authFieldDefinitions.phone.maxLength}
        error={errorText(errors.phone?.message)}
        {...register("phone")}
      />
      <AuthPasswordInput
        label={t("fields.password")}
        autoComplete={authFieldDefinitions.loginPassword.autoComplete}
        error={errorText(errors.password?.message)}
        {...register("password")}
      />
      {/* No request here: the forgot screen collects the phone (prefilled) and sends the code. */}
      <Link
        className="auth-forgot-link-anchor"
        to={AUTH_PATHS.forgotPassword}
        state={{ phone: (getValues("phone") ?? "").trim() }}
      >
        {t("login.forgotPassword")}
      </Link>
      <AuthApiError error={loginMutation.error} hideCodes={["INVALID_CREDENTIALS", "PHONE_NOT_VERIFIED"]} />
      <Button type="submit" loading={isSubmitting || loginMutation.isPending}>{t("login.submit")}</Button>
    </form>
  );
}
