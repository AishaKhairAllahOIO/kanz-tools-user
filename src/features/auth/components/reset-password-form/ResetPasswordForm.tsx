import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";
import { resetPasswordSchema, type ResetPasswordFormValues } from "../../schemas/auth.schema";
import { useResetPassword } from "../../hooks/useResetPassword";
import { getFieldErrors, isApiError } from "../../../../shared/api/axiosError";
import { Button } from "../../../../shared/ui/Button";
import { useSessionStore } from "../../../core/session/session.store";
import { AuthPasswordInput } from "../AuthPasswordInput";
import { AUTH_CONSTANTS } from "../../types/auth.types";
import { AUTH_PATHS } from "../../.routes/auth.paths";

interface ResetPasswordFormProps {
  resetToken: string;
}

export function ResetPasswordForm({ resetToken }: ResetPasswordFormProps) {
  const { t } = useTranslation("auth");
  const navigate = useNavigate();
  const resetMutation = useResetPassword();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordFormValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { resetToken, password: "", passwordConfirmation: "" },
  });

  const onSubmit = handleSubmit(async (values) => {
    try {
      await resetMutation.mutateAsync({
        resetToken,
        password: values.password,
        passwordConfirmation: values.passwordConfirmation,
      });
      useSessionStore.getState().clearResetToken();
      navigate(AUTH_PATHS.login, {
        replace: true,
        state: { [AUTH_CONSTANTS.navigationStateKeys.passwordResetSucceeded]: true },
      });
    } catch (error) {
      if (isApiError(error)) {
        const fieldErrors = getFieldErrors(error);
        if (fieldErrors.password) setError("password", { type: "server", message: "validation.field" });
        if (fieldErrors.passwordConfirmation) setError("passwordConfirmation", { type: "server", message: "validation.field" });
        if (error.code === "RESET_TOKEN_INVALID") {
          useSessionStore.getState().clearResetToken();
          navigate(AUTH_PATHS.login, { replace: true });
        }
      }
    }
  });

  const errorText = (key: string | undefined) => key ? t(key) : undefined;

  return (
    <form className="auth-form auth-card" onSubmit={onSubmit} noValidate>
      <AuthPasswordInput
        label={t("fields.password")}
        autoComplete="new-password"
        error={errorText(errors.password?.message)}
        {...register("password")}
      />
      <AuthPasswordInput
        label={t("fields.passwordConfirmation")}
        autoComplete="new-password"
        error={errorText(errors.passwordConfirmation?.message)}
        {...register("passwordConfirmation")}
      />
      {resetMutation.error && isApiError(resetMutation.error) && (
        <p className="auth-api-error" role="alert">
          {t(`errors.${resetMutation.error.code}`, { defaultValue: t("errors.UNKNOWN_ERROR") })}
        </p>
      )}
      <Button type="submit" loading={isSubmitting || resetMutation.isPending}>
        {t("reset.submit")}
      </Button>
    </form>
  );
}
