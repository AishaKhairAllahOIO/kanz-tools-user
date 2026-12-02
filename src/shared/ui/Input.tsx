import {
  forwardRef,
  useId,
  type InputHTMLAttributes,
  type ReactNode,
} from "react";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  startAdornment?: ReactNode;
  endAdornment?: ReactNode;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, startAdornment, endAdornment, id, className = "", ...props }, ref) => {
    const generatedId = useId();
    const inputId = id ?? generatedId;

    return (
      <div className={`ui-field ${error ? "ui-field-error" : ""} ${className}`}>
        <label htmlFor={inputId}>{label}</label>
        {startAdornment || endAdornment ? (
          <div className="ui-input-wrapper">
            <input
              {...props}
              ref={ref}
              id={inputId}
              aria-invalid={Boolean(error)}
              aria-describedby={error ? `${inputId}-error` : undefined}
            />
            {startAdornment && (
              <span className="ui-input-adornment ui-input-adornment-start">
                {startAdornment}
              </span>
            )}
            {endAdornment && (
              <span className="ui-input-adornment ui-input-adornment-end">
                {endAdornment}
              </span>
            )}
          </div>
        ) : (
          <input
            {...props}
            ref={ref}
            id={inputId}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? `${inputId}-error` : undefined}
          />
        )}
        {error && (
          <span className="ui-field-error-text" id={`${inputId}-error`}>
            {error}
          </span>
        )}
      </div>
    );
  },
);

Input.displayName = "Input";
