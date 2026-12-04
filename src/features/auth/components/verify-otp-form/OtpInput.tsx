import { forwardRef, useId, useRef, type ClipboardEvent, type KeyboardEvent } from "react";
import { useTranslation } from "react-i18next";
import { AUTH_CONSTANTS } from "@features/auth/types/auth.types";

interface OtpInputProps {
  label: string;
  error?: string;
  disabled?: boolean;
  name: string;
  value: string;
  onChange: (value: string) => void;
  onBlur: () => void;
}

export const OtpInput = forwardRef<HTMLInputElement, OtpInputProps>(
  ({ label, error, disabled, name, value, onChange, onBlur }, ref) => {
    const generatedId = useId();
    const labelId = `${generatedId}-label`;
    const errorId = `${generatedId}-error`;
    const inputRefs = useRef<Array<HTMLInputElement | null>>([]);
    const { t } = useTranslation("auth");
    const digits = Array.from(
      { length: AUTH_CONSTANTS.otpLength },
      (_, index) => value[index] ?? "",
    );

    const setDigit = (index: number, digit: string) => {
      const next = [...digits];
      next[index] = digit;
      onChange(next.join(""));
    };

    const handleChange = (index: number, input: string) => {
      const enteredDigits = input.replace(/\D/g, "").slice(0, AUTH_CONSTANTS.otpLength - index);
      if (!enteredDigits) {
        setDigit(index, "");
        return;
      }

      const next = [...digits];
      enteredDigits.split("").forEach((digit, offset) => {
        next[index + offset] = digit;
      });
      onChange(next.join(""));
      inputRefs.current[Math.min(index + enteredDigits.length, AUTH_CONSTANTS.otpLength - 1)]?.focus();
    };

    const handlePaste = (event: ClipboardEvent<HTMLInputElement>) => {
      event.preventDefault();
      const pastedDigits = event.clipboardData
        .getData("text")
        .replace(/\D/g, "")
        .slice(0, AUTH_CONSTANTS.otpLength);
      if (!pastedDigits) return;

      onChange(pastedDigits);
      inputRefs.current[Math.min(pastedDigits.length, AUTH_CONSTANTS.otpLength) - 1]?.focus();
    };

    const handleKeyDown = (index: number, event: KeyboardEvent<HTMLInputElement>) => {
      if (event.key === "ArrowLeft" && index > 0) {
        event.preventDefault();
        inputRefs.current[index - 1]?.focus();
      } else if (event.key === "ArrowRight" && index < AUTH_CONSTANTS.otpLength - 1) {
        event.preventDefault();
        inputRefs.current[index + 1]?.focus();
      } else if (event.key === "Backspace" && !digits[index] && index > 0) {
        event.preventDefault();
        setDigit(index - 1, "");
        inputRefs.current[index - 1]?.focus();
      }
    };

    return (
      <div className={`auth-field otp-field ${error ? "auth-field-error" : ""}`}>
        <span className="auth-visually-hidden" id={labelId}>{label}</span>
        <div
          className="otp-inputs"
          role="group"
          aria-labelledby={labelId}
          aria-describedby={error ? errorId : undefined}
        >
          {digits.map((digit, index) => (
            <input
              key={index}
              ref={(input) => {
                inputRefs.current[index] = input;
                if (index === 0) {
                  if (typeof ref === "function") ref(input);
                  else if (ref) ref.current = input;
                }
              }}
              name={index === 0 ? name : undefined}
              className="otp-input"
              type="text"
              inputMode="numeric"
              autoComplete={index === 0 ? "one-time-code" : "off"}
              maxLength={1}
              pattern="[0-9]"
              placeholder="_"
              value={digit}
              disabled={disabled}
              aria-label={t("otp.digitLabel", { digit: index + 1 })}
              aria-invalid={Boolean(error)}
              onFocus={(event) => event.currentTarget.select()}
              onChange={(event) => handleChange(index, event.currentTarget.value)}
              onKeyDown={(event) => handleKeyDown(index, event)}
              onPaste={handlePaste}
              onBlur={onBlur}
            />
          ))}
        </div>
        {error && (
          <span className="auth-field-error-text" id={errorId}>
            {error}
          </span>
        )}
      </div>
    );
  },
);

OtpInput.displayName = "OtpInput";
