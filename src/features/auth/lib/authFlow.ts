import { useEffect } from "react";
import type { NavigateFunction } from "react-router";
import type { FieldValues, Path, UseFormSetError, UseFormWatch } from "react-hook-form";
import { getFieldErrors, type ApiError } from "../../../shared/api/axiosError";
import { AUTH_PATHS } from "../.routes/auth.paths";
import { AUTH_CONSTANTS, type OtpPurpose } from "../types/auth.types";

const { navigationStateKeys } = AUTH_CONSTANTS;

export function goToOtp(
  navigate: NavigateFunction,
  args: { phone: string; purpose: OtpPurpose; resendAvailableIn?: number },
) {
  navigate(AUTH_PATHS.verifyOtp, {
    state: {
      [navigationStateKeys.phone]: args.phone,
      [navigationStateKeys.purpose]: args.purpose,
      [navigationStateKeys.resendAvailableIn]:
        args.resendAvailableIn ?? AUTH_CONSTANTS.resendCooldownSeconds,
    },
  });
}


export function applyServerErrors<T extends FieldValues>(
  error: ApiError,
  setError: UseFormSetError<T>,
  options: {
    fields: readonly Path<T>[];
    byCode?: Partial<Record<string, Path<T>>>;
  },
): boolean {
  let shownInline = false;
  const codeField = options.byCode?.[error.code];
  if (codeField) {
    setError(codeField, { type: "server", message: `errors.${error.code}` });
    shownInline = true;
  }
  const details = getFieldErrors(error);
  for (const field of options.fields) {
    if (details[field as string]) {
      setError(field, { type: "server", message: "validation.field" });
      shownInline = true;
    }
  }
  return shownInline;
}

export function useResetOnEdit<T extends FieldValues>(
  watch: UseFormWatch<T>,
  ...resets: Array<() => void>
) {
  useEffect(() => {
    const subscription = watch(() => resets.forEach((reset) => reset()));
    return () => subscription.unsubscribe();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [watch, ...resets]);
}
