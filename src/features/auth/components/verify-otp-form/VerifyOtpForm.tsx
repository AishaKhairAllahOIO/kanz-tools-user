import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";
import { verifyOtpSchema, verifyResetOtpSchema, type VerifyOtpFormValues } from "../../schemas/auth.schema";
import { AUTH_CONSTANTS, type OtpPurpose } from "../../types/auth.types";
import { useVerifyOtp } from "../../hooks/useVerifyOtp";
import { useVerifyResetOtp } from "../../hooks/useVerifyResetOtp";
import { useResendOtp } from "../../hooks/useResendOtp";
import { toApiError } from "../../../../shared/api/axiosError";
import { OtpInput } from "./OtpInput";
import { AuthApiError } from "../AuthApiError";
import { Button } from "../../../../shared/ui/Button";
import { useSessionStore } from "../../../core/session/session.store";
import { formatCountdown, maskPhone } from "../../lib/phone";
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
  const isRegister = purpose === AUTH_CONSTANTS.purposes.register;
  const verifyRegistration = useVerifyOtp();
  const verifyReset = useVerifyResetOtp();
  const resendMutation = useResendOtp();
  const verification = isRegister ? verifyRegistration : verifyReset;

  const [countdown, setCountdown] = useState(initialResendAvailableIn || AUTH_CONSTANTS.resendCooldownSeconds);
  // Too many wrong attempts: input and submit stay disabled until the server cooldown ends.
  const [locked, setLocked] = useState(false);

  const { control, handleSubmit, setError, setValue, setFocus, formState: { errors, isSubmitting } } =
    useForm<VerifyOtpFormValues>({
      resolver: zodResolver(isRegister ? verifyOtpSchema : verifyResetOtpSchema),
      defaultValues: { phone, otp: "" },
    });

  useEffect(() => {
    if (countdown <= 0) {
      setLocked(false);
      return;
    }
    const timer = window.setTimeout(() => setCountdown((value) => value - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [countdown]);

  const startCooldown = (seconds: number | undefined, lock = false) => {
    setCountdown(seconds ?? AUTH_CONSTANTS.resendCooldownSeconds);
    if (lock) setLocked(true);
  };

  const onSubmit = handleSubmit(async ({ otp }) => {
    if (locked) return;
    resendMutation.reset();
    try {
      if (isRegister) {
        await verifyRegistration.mutateAsync({ phone, otp });
        navigate(LANDING_PATHS.home, { replace: true });
      } else {
        const result = await verifyReset.mutateAsync({ phone, otp });
        useSessionStore.getState().setResetToken(result.resetToken);
        navigate(AUTH_PATHS.resetPassword, { replace: true });
      }
    } catch (caught) {
      const error = toApiError(caught);
      if (error.code === "OTP_ATTEMPTS_EXCEEDED") {
        startCooldown(error.retryAfterSeconds, true);
      }
      if (error.code === "OTP_INVALID" || error.code === "OTP_EXPIRED" || error.code === "OTP_ALREADY_USED") {
        // Shown on the boxes themselves; clear them so the user can retype right away.
        setError("otp", { type: "server", message: `errors.${error.code}` });
        setValue("otp", "", { shouldValidate: false });
        window.setTimeout(() => setFocus("otp"), 0);
      }
    }
  });

  const resend = async () => {
    if (countdown > 0 || resendMutation.isPending) return;
    verification.reset();
    try {
      const result = await resendMutation.mutateAsync({ phone, purpose });
      setValue("otp", "");
      startCooldown(result.resendAvailableIn);
    } catch (caught) {
      const error = toApiError(caught);
      if (error.retryAfterSeconds) startCooldown(error.retryAfterSeconds, error.code === "OTP_ATTEMPTS_EXCEEDED");
    }
  };

  const inlineCodes = ["OTP_INVALID", "OTP_EXPIRED", "OTP_ALREADY_USED"];

  return (
    <form className="auth-form" onSubmit={onSubmit} noValidate>
      <div className="auth-otp-meta">
        <p className="auth-card-note">
          {t("otp.sentTo")} <bdi className="auth-phone-mask">{maskPhone(phone)}</bdi>
        </p>
        <button
          type="button"
          className="auth-resend-button"
          disabled={countdown > 0 || resendMutation.isPending}
          aria-busy={resendMutation.isPending}
          onClick={resend}
        >
          {countdown > 0 ? t("otp.resendCountdown", { time: formatCountdown(countdown) }) : t("otp.resend")}
        </button>
      </div>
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
            disabled={locked || verification.isPending}
            error={errors.otp?.message ? t(errors.otp.message) : undefined}
          />
        )}
      />
      {locked && <p className="auth-attempt-lock" role="status">{t("otp.attemptLimit")}</p>}
      <AuthApiError error={verification.error ?? resendMutation.error} hideCodes={inlineCodes} />
      <Button type="submit" loading={isSubmitting || verification.isPending} disabled={locked}>
        {t("otp.verify")}
      </Button>
    </form>
  );
}
