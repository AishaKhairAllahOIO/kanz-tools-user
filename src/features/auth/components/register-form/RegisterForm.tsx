import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";
import { authFieldDefinitions, registerSchema, type RegisterFormValues } from "../../schemas/auth.schema";
import { useRegister } from "../../hooks/useRegister";
import { getFieldErrors, isApiError } from "../../../../shared/api/axiosError";
import { Input } from "../../../../shared/ui/Input";
import { Button } from "../../../../shared/ui/Button";
import { AuthPasswordInput } from "../AuthPasswordInput";
import { AUTH_CONSTANTS } from "../../types/auth.types";
import { AUTH_PATHS } from "../../.routes/auth.paths";
import { AuthPhoneInput } from "../AuthPhoneInput";
import { toInternationalPhone } from "../../schemas/auth.schema";

export function RegisterForm() {
  const { t } = useTranslation("auth");
  const navigate = useNavigate();
  const registerMutation = useRegister();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = handleSubmit(async (values) => {
    try {
      const phone = toInternationalPhone(values.phone);
      const result = await registerMutation.mutateAsync({ ...values, phone });
      navigate(AUTH_PATHS.verifyOtp, {
        state: {
          [AUTH_CONSTANTS.navigationStateKeys.phone]: phone,
          [AUTH_CONSTANTS.navigationStateKeys.purpose]: AUTH_CONSTANTS.purposes.register,
          [AUTH_CONSTANTS.navigationStateKeys.resendAvailableIn]: result.resendAvailableIn,
        },
      });
    } catch (error) {
      if (isApiError(error)) {
        const fieldErrors = getFieldErrors(error);
        for (const field of Object.keys(fieldErrors)) {
          if (field === "fullName" || field === "phone" || field === "password" || field === "passwordConfirmation") {
            setError(field, {
              type: "server",
              message: "validation.field",
            });
          }
        }
      }
    }
  });

  const errorText = (key: string | undefined) => key ? t(key) : undefined;
  const registerErrorCode = isApiError(registerMutation.error)
    ? registerMutation.error.code
    : "UNKNOWN_ERROR";

  return (
    <form className="auth-form auth-card" onSubmit={onSubmit} noValidate>
      <Input
        label={t("fields.fullName")}
        autoComplete={authFieldDefinitions.fullName.autoComplete}
        error={errorText(errors.fullName?.message)}
        {...register("fullName")}
      />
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
        autoComplete={authFieldDefinitions.password.autoComplete}
        error={errorText(errors.password?.message)}
        {...register("password")}
      />
      <AuthPasswordInput
        label={t("fields.passwordConfirmation")}
        autoComplete={authFieldDefinitions.password.autoComplete}
        error={errorText(errors.passwordConfirmation?.message)}
        {...register("passwordConfirmation")}
      />
      {registerMutation.error && (
        <p className="auth-api-error" role="alert">
          {t(`errors.${registerErrorCode}`, { defaultValue: t("errors.UNKNOWN_ERROR") })}
        </p>
      )}
      <Button type="submit" loading={isSubmitting || registerMutation.isPending}>
        {t("register.submit")}
      </Button>
    </form>
  );
}
