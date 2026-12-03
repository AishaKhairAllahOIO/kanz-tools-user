import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";
import { resetPasswordSchema, type ResetPasswordFormValues } from "../../schemas/auth.schema";
import { useResetPassword } from "../../hooks/useResetPassword";
import { applyServerErrors, useResetOnEdit } from "../../lib/authFlow";
import { toApiError } from "../../../../shared/api/axiosError";
import { Button } from "../../../../shared/ui/Button";
import { useSessionStore } from "../../../core/session/session.store";
import { AuthApiError } from "../AuthApiError";
import { AuthPasswordInput } from "../AuthPasswordInput";
import { AUTH_CONSTANTS } from "../../types/auth.types";
import { AUTH_PATHS } from "../../.routes/auth.paths";

const FIELDS = ["password", "passwordConfirmation"] as const;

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
    watch,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordFormValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { resetToken, password: "", passwordConfirmation: "" },
  });

  useResetOnEdit(watch, resetMutation.reset);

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
    } catch (caught) {
      const error = toApiError(caught);
      applyServerErrors(error, setError, { fields: FIELDS });
      if (error.code === "RESET_TOKEN_INVALID") {
        // The grant expired or was used: restart the flow and say why.
        useSessionStore.getState().clearResetToken();
        navigate(AUTH_PATHS.login, { replace: true, state: { resetExpired: true } });
      }
    }
  });

  const errorText = (key: string | undefined) => (key ? t(key) : undefined);

  return (
    <form className="auth-form" onSubmit={onSubmit} noValidate>
      <AuthPasswordInput
        label={t("fields.newPassword")}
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
      <AuthApiError error={resetMutation.error} />
      <Button type="submit" loading={isSubmitting || resetMutation.isPending}>
        {t("reset.submit")}
      </Button>
    </form>
  );
}
