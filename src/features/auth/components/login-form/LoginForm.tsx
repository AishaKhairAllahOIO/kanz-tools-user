import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { useNavigate, useSearchParams } from "react-router";
import { authFieldDefinitions, forgotPasswordSchema, loginSchema, type LoginFormValues } from "../../schemas/auth.schema";
import { useLogin } from "../../hooks/useLogin";
import { useForgotPassword } from "../../hooks/useForgotPassword";
import { getFieldErrors, isApiError } from "../../../../shared/api/axiosError";
import { Button } from "../../../../shared/ui/Button";
import { AuthPasswordInput } from "../AuthPasswordInput";
import { AUTH_CONSTANTS } from "../../types/auth.types";
import { AUTH_PATHS } from "../../.routes/auth.paths";
import { LANDING_PATHS } from "../../../landing/.routes/landing.paths";
import { AuthPhoneInput } from "../AuthPhoneInput";
import { toInternationalPhone } from "../../schemas/auth.schema";

export function LoginForm() {
  const { t } = useTranslation("auth");
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const loginMutation = useLogin();
  const forgotMutation = useForgotPassword();
  const {
    register,
    handleSubmit,
    setError,
    trigger,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = handleSubmit(async (values) => {
    const phone = toInternationalPhone(values.phone);
    try {
      await loginMutation.mutateAsync({ ...values, phone });
      const redirect = searchParams.get("redirect");
      const destination = redirect?.startsWith("/") && !redirect.startsWith("//")
        ? redirect
        : LANDING_PATHS.home;
      navigate(destination, { replace: true });
    } catch (error) {
      if (isApiError(error)) {
        const fieldErrors = getFieldErrors(error);
        for (const field of Object.keys(fieldErrors)) {
          if (field === "phone" || field === "password") {
            setError(field, {
              type: "server",
              message: "validation.field",
            });
          }
        }
        if (error.code === "PHONE_NOT_VERIFIED") {
          navigate(AUTH_PATHS.verifyOtp, {
            state: {
              [AUTH_CONSTANTS.navigationStateKeys.phone]: phone,
              [AUTH_CONSTANTS.navigationStateKeys.purpose]: AUTH_CONSTANTS.purposes.register,
              [AUTH_CONSTANTS.navigationStateKeys.resendAvailableIn]: AUTH_CONSTANTS.resendCooldownSeconds,
            },
          });
        }
      }
    }
  });

  const forgotPassword = async () => {
    const valid = await trigger("phone");
    if (!valid) return;

    const localPhone = getValues("phone");
    const parsed = forgotPasswordSchema.safeParse({ phone: localPhone });
    if (!parsed.success) return;
    const phone = toInternationalPhone(localPhone);

    try {
      const result = await forgotMutation.mutateAsync({ phone });
      navigate(AUTH_PATHS.verifyOtp, {
        state: {
          [AUTH_CONSTANTS.navigationStateKeys.phone]: phone,
          [AUTH_CONSTANTS.navigationStateKeys.purpose]: AUTH_CONSTANTS.purposes.passwordReset,
          [AUTH_CONSTANTS.navigationStateKeys.resendAvailableIn]: result.resendAvailableIn,
        },
      });
    } catch (error) {
      if (isApiError(error) && error.details.length) {
        setError("phone", { type: "server", message: "validation.field" });
      }
    }
  };

  const errorText = (key: string | undefined) => key ? t(key) : undefined;
  const mutationError = loginMutation.error ?? forgotMutation.error;

  return (
    <form className="auth-form auth-card" onSubmit={onSubmit} noValidate>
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
      <button type="button" className="auth-forgot-link" onClick={forgotPassword} disabled={forgotMutation.isPending}>
        {t("login.forgotPassword")}
      </button>
      {mutationError && isApiError(mutationError) && (
        <p className="auth-api-error" role="alert">
          {t(`errors.${mutationError.code}`, { defaultValue: t("errors.UNKNOWN_ERROR") })}
        </p>
      )}
      <Button type="submit" loading={isSubmitting || loginMutation.isPending}>
        {t("login.submit")}
      </Button>
    </form>
  );
}
