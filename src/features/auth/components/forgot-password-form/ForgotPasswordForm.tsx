import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import {
  forgotPasswordSchema,
  toInternationalPhone,
  type ForgotPasswordFormValues,
} from "../../schemas/auth.schema";
import { useForgotPassword } from "../../hooks/useForgotPassword";
import { getFieldErrors, isApiError } from "../../../../shared/api/axiosError";
import { AuthPhoneInput } from "../AuthPhoneInput";
import { Button } from "../../../../shared/ui/Button";

interface ForgotPasswordFormProps {
  onSuccess: (phone: string, resendAvailableIn: number) => void;
}

export function ForgotPasswordForm({ onSuccess }: ForgotPasswordFormProps) {
  const { t } = useTranslation("auth");
  const mutation = useForgotPassword();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(forgotPasswordSchema),
  });

  const onSubmit = handleSubmit(async ({ phone }) => {
    const internationalPhone = toInternationalPhone(phone);
    try {
      const result = await mutation.mutateAsync({ phone: internationalPhone });
      onSuccess(internationalPhone, result.resendAvailableIn);
    } catch (error) {
      if (isApiError(error)) {
        if (getFieldErrors(error).phone) setError("phone", { type: "server", message: "validation.field" });
      }
    }
  });

  const errorText = (key: string | undefined) => key ? t(key) : undefined;

  return (
    <form className="auth-form auth-card" onSubmit={onSubmit} noValidate>
      <AuthPhoneInput
        label={t("fields.phone")}
        inputMode="tel"
        autoComplete="tel"
        error={errorText(errors.phone?.message)}
        {...register("phone")}
      />
      {mutation.error && isApiError(mutation.error) && (
        <p className="auth-api-error" role="alert">
          {t(`errors.${mutation.error.code}`, { defaultValue: t("errors.UNKNOWN_ERROR") })}
        </p>
      )}
      <Button type="submit" loading={isSubmitting || mutation.isPending}>
        {t("login.forgotPassword")}
      </Button>
    </form>
  );
}
