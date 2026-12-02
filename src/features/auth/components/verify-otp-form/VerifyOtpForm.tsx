import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";
import { verifyOtpSchema, verifyResetOtpSchema, type VerifyOtpFormValues } from "../../schemas/auth.schema";
import type { OtpPurpose } from "../../types/auth.types";
import { useVerifyOtp } from "../../hooks/useVerifyOtp";
import { useVerifyResetOtp } from "../../hooks/useVerifyResetOtp";
import { useResendOtp } from "../../hooks/useResendOtp";
import { getFieldErrors, isApiError } from "../../../../shared/api/axiosError";
import { OtpInput } from "../verify-otp-form/OtpInput";
import { Button } from "../../../../shared/ui/Button";
import { useSessionStore } from "../../../core/session/session.store";
import { AUTH_CONSTANTS } from "../../types/auth.types";
import { AUTH_PATHS } from "../../.routes/auth.paths";
import { LANDING_PATHS } from "../../../landing/.routes/landing.paths";

interface VerifyOtpFormProps {
  phone: string;
  purpose: OtpPurpose;
  initialResendAvailableIn: number;
}

export function VerifyOtpForm({ phone, purpose, initialResendAvailableIn }: VerifyOtpFormProps) {
  const { t } = useTranslation("auth");
  const navigate = useNavigate();
  const verifyRegistration = useVerifyOtp();
  const verifyReset = useVerifyResetOtp();
  const resendMutation = useResendOtp();
  const [countdown, setCountdown] = useState(initialResendAvailableIn || AUTH_CONSTANTS.resendCooldownSeconds);
  const [attemptLocked, setAttemptLocked] = useState(false);
  const [lockSeconds, setLockSeconds] = useState(0);
  const verificationMutation = purpose === AUTH_CONSTANTS.purposes.register
    ? verifyRegistration
    : verifyReset;
  const schema = purpose === AUTH_CONSTANTS.purposes.register ? verifyOtpSchema : verifyResetOtpSchema;

  const {
    control,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<VerifyOtpFormValues>({
    resolver: zodResolver(schema),
    defaultValues: { phone, otp: "" },
  });

  useEffect(() => {
    if (countdown <= 0) return;
    const timer = window.setInterval(() => {
      setCountdown((value) => Math.max(0, value - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [countdown]);

  useEffect(() => {
    if (!attemptLocked) return;
    const timer = window.setTimeout(() => {
      setAttemptLocked(false);
    }, lockSeconds * 1000);
    return () => window.clearTimeout(timer);
  }, [attemptLocked, lockSeconds]);

  const onSubmit = handleSubmit(async (values) => {
    if (attemptLocked) return;
    try {
      if (purpose === AUTH_CONSTANTS.purposes.register) {
        await verifyRegistration.mutateAsync({ phone, otp: values.otp });
        navigate(LANDING_PATHS.home, { replace: true });
      } else {
        const result = await verifyReset.mutateAsync({ phone, otp: values.otp });
        useSessionStore.getState().setResetToken(result.resetToken);
        navigate(AUTH_PATHS.resetPassword, { replace: true });
      }
    } catch (error) {
      if (isApiError(error)) {
        if (error.code === "OTP_ATTEMPTS_EXCEEDED") {
          const seconds = error.retryAfterSeconds ?? AUTH_CONSTANTS.resendCooldownSeconds;
          setCountdown(seconds);
          setLockSeconds(seconds);
          setAttemptLocked(true);
        }
        if (getFieldErrors(error).otp) setError("otp", { type: "server", message: "validation.field" });
      }
    }
  });

  const resend = async () => {
    if (countdown > 0 || resendMutation.isPending) return;
    try {
      const result = await resendMutation.mutateAsync({ phone, purpose });
      setCountdown(result.resendAvailableIn || AUTH_CONSTANTS.resendCooldownSeconds);
    } catch (error) {
      if (isApiError(error) && error.code === "OTP_ATTEMPTS_EXCEEDED") {
        const seconds = error.retryAfterSeconds ?? AUTH_CONSTANTS.resendCooldownSeconds;
        setCountdown(seconds);
        setLockSeconds(seconds);
      }
    }
  };

  const errorText = (key: string | undefined) => key ? t(key) : undefined;
  const mutationError = verificationMutation.error ?? resendMutation.error;

  return (
    <form className="auth-form auth-card" onSubmit={onSubmit} noValidate>
      <Controller
        control={control}
        name="otp"
        render={({ field }) => (
          <OtpInput
            ref={field.ref}
            name={field.name}
            value={field.value ?? ""}
            onChange={field.onChange}
            onBlur={field.onBlur}
            label={t("fields.otp")}
            disabled={attemptLocked || verificationMutation.isPending}
            error={errorText(errors.otp?.message)}
          />
        )}
      />
      {attemptLocked && (
        <p className="auth-attempt-lock" role="status">{t("otp.attemptLimit")}</p>
      )}
      {mutationError && isApiError(mutationError) && (
        <p className="auth-api-error" role="alert">
          {t(`errors.${mutationError.code}`, { defaultValue: t("errors.UNKNOWN_ERROR") })}
        </p>
      )}
      <Button type="submit" loading={isSubmitting || verificationMutation.isPending} disabled={attemptLocked}>
        {t("otp.verify")}
      </Button>
      <button
        type="button"
        className="auth-resend-button"
        disabled={countdown > 0 || resendMutation.isPending}
        onClick={resend}
      >
        {countdown > 0
          ? t("otp.resendCountdown", { seconds: countdown })
          : t("otp.resend")}
      </button>
    </form>
  );
}
