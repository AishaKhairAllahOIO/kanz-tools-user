import { forwardRef, useState, type InputHTMLAttributes } from "react";
import { EyeIcon, EyeOffIcon } from "../../../shared/components/icons";
import { useTranslation } from "react-i18next";
import { Input } from "../../../shared/ui/Input";

interface AuthPasswordInputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
}

export const AuthPasswordInput = forwardRef<HTMLInputElement, AuthPasswordInputProps>(
  ({ label, error, className = "", ...props }, ref) => {
    const { t } = useTranslation("auth");
    const [visible, setVisible] = useState(false);

    return (
      <Input
        {...props}
        ref={ref}
        label={label}
        error={error}
        type={visible ? "text" : "password"}
        className={`auth-password-input ${className}`}
        endAdornment={
          <button
            type="button"
            className="auth-password-toggle"
            onClick={() => setVisible((value) => !value)}
            aria-label={visible ? t("common.hidePassword") : t("common.showPassword")}
            aria-pressed={visible}
          >
            {visible ? <EyeIcon width={20} height={20} /> : <EyeOffIcon width={20} height={20} />}
          </button>
        }
      />
    );
  },
);

AuthPasswordInput.displayName = "AuthPasswordInput";
