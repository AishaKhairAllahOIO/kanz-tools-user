import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import {
  forgotPasswordSchema,
  toInternationalPhone,
  type ForgotPasswordFormValues,
} from "../../schemas/auth.schema";
import { useForgotPassword } from "../../hooks/useForgotPassword";
import { applyServerErrors, useResetOnEdit } from "../../lib/authFlow";
import { toApiError } from "../../../../shared/api/axiosError";
import { AuthApiError } from "../AuthApiError";
import { AuthPhoneInput } from "../AuthPhoneInput";
import { Button } from "../../../../shared/ui/Button";

interface ForgotPasswordFormProps {
  /** Phone typed on the login screen, carried over so the user does not retype it. */
  initialPhone?: string;
  onSuccess: (phone: string, resendAvailableIn: number) => void;
}

export function ForgotPasswordForm({ initialPhone, onSuccess }: ForgotPasswordFormProps) {
  const { t } = useTranslation("auth");
  const mutation = useForgotPassword();
  const { register, handleSubmit, setError, watch, formState: { errors, isSubmitting } } =
    useForm<ForgotPasswordFormValues>({
      resolver: zodResolver(forgotPasswordSchema),
      defaultValues: { phone: initialPhone ?? "" },
    });

  useResetOnEdit(watch, mutation.reset);

  const onSubmit = handleSubmit(async ({ phone }) => {
    const internationalPhone = toInternationalPhone(phone);
    try {
      const result = await mutation.mutateAsync({ phone: internationalPhone });
      onSuccess(internationalPhone, result.resendAvailableIn);
    } catch (caught) {
      applyServerErrors(toApiError(caught), setError, { fields: ["phone"] });
    }
  });

  return (
    <form className="auth-form" onSubmit={onSubmit} noValidate>
      <p className="auth-card-note">{t("forgot.description")}</p>
      <AuthPhoneInput
        label={t("fields.phone")}
        inputMode="tel"
        autoComplete="tel"
        error={errors.phone?.message ? t(errors.phone.message) : undefined}
        {...register("phone")}
      />
      <AuthApiError error={mutation.error} />
      <Button type="submit" loading={isSubmitting || mutation.isPending}>{t("forgot.submit")}</Button>
    </form>
  );
}
