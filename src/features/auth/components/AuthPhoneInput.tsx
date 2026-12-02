import { forwardRef } from "react";
import type { InputHTMLAttributes } from "react";
import { PhoneNumberInput } from "../../../shared/ui/PhoneNumberInput";

interface AuthPhoneInputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
}

export const AuthPhoneInput = forwardRef<HTMLInputElement, AuthPhoneInputProps>(
  ({ label, error, className = "", ...props }, ref) => {
    return (
      <PhoneNumberInput
        {...props}
        ref={ref}
        label={label}
        error={error}
        className={`auth-phone-input ${className}`}
      />
    );
  },
);

AuthPhoneInput.displayName = "AuthPhoneInput";
