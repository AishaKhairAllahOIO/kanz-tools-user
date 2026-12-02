import { forwardRef, type ChangeEvent, type InputHTMLAttributes } from "react";
import { Input } from "./Input";
import { SYRIA_PHONE_PREFIX, toLocalPhone } from "../utils/phone";

interface PhoneNumberInputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
}

export const PhoneNumberInput = forwardRef<HTMLInputElement, PhoneNumberInputProps>(
  ({ className = "", onChange, ...props }, ref) => {
    function handleChange(event: ChangeEvent<HTMLInputElement>) {
      const localPhone = toLocalPhone(event.currentTarget.value);
      if (event.currentTarget.value !== localPhone) {
        event.currentTarget.value = localPhone;
      }
      onChange?.(event);
    }

    return (
      <Input
        {...props}
        ref={ref}
        type="tel"
        inputMode="tel"
        startAdornment={SYRIA_PHONE_PREFIX}
        className={`phone-number-input ${className}`}
        onChange={handleChange}
      />
    );
  },
);

PhoneNumberInput.displayName = "PhoneNumberInput";
