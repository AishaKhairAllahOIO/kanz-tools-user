import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";
import {
  authFieldDefinitions,
  registerSchema,
  toInternationalPhone,
  type RegisterFormValues,
} from "../../schemas/auth.schema";
import { useRegister } from "../../hooks/useRegister";
import { applyServerErrors, goToOtp, useResetOnEdit } from "../../lib/authFlow";
import { toApiError } from "../../../../shared/api/axiosError";
import { Input } from "../../../../shared/ui/Input";
import { Button } from "../../../../shared/ui/Button";
import { AuthApiError } from "../AuthApiError";
import { AuthPasswordInput } from "../AuthPasswordInput";
import { AuthPhoneInput } from "../AuthPhoneInput";
import { AUTH_CONSTANTS } from "../../types/auth.types";

const FIELDS = ["fullName", "phone", "password", "passwordConfirmation"] as const;

export function RegisterForm() {
  const { t } = useTranslation("auth");
  const navigate = useNavigate();
  const registerMutation = useRegister();
  const {
    register,
    handleSubmit,
    setError,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({ resolver: zodResolver(registerSchema) });

  useResetOnEdit(watch, registerMutation.reset);

  const onSubmit = handleSubmit(async (values) => {
    const phone = toInternationalPhone(values.phone);
    try {
      const result = await registerMutation.mutateAsync({ ...values, phone });
      goToOtp(navigate, {
        phone,
        purpose: AUTH_CONSTANTS.purposes.register,
        resendAvailableIn: result.resendAvailableIn,
      });
    } catch (caught) {
      const apiError = toApiError(caught);
      // The backend commits the account before sending the WhatsApp code. If delivery fails the
      // account already exists, so retrying "register" would only say "already registered":
      // continue to the OTP screen, where the code can be re-sent.
      if (apiError.code === "OTP_DELIVERY_FAILED") {
        goToOtp(navigate, { phone, purpose: AUTH_CONSTANTS.purposes.register, resendAvailableIn: 3 });
        return;
      }
      applyServerErrors(apiError, setError, {
        fields: FIELDS,
        byCode: { PHONE_ALREADY_REGISTERED: "phone" },
      });
    }
  });

  const errorText = (key: string | undefined) => (key ? t(key) : undefined);

  return (
    <form className="auth-form" onSubmit={onSubmit} noValidate>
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
      <div className="auth-field-group">
        <AuthPasswordInput
          label={t("fields.password")}
          autoComplete={authFieldDefinitions.password.autoComplete}
          error={errorText(errors.password?.message)}
          {...register("password")}
        />
        <p className="auth-hint">{t("register.passwordHint")}</p>
      </div>
      <AuthPasswordInput
        label={t("fields.passwordConfirmation")}
        autoComplete={authFieldDefinitions.password.autoComplete}
        error={errorText(errors.passwordConfirmation?.message)}
        {...register("passwordConfirmation")}
      />
      <AuthApiError error={registerMutation.error} hideCodes={["PHONE_ALREADY_REGISTERED"]} />
      <Button type="submit" loading={isSubmitting || registerMutation.isPending}>
        {t("register.submit")}
      </Button>
    </form>
  );
}
