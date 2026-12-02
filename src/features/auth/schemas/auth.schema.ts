
import { z } from "zod";
import { AUTH_CONSTANTS } from "../types/auth.types";

export { toInternationalPhone } from "../../../shared/utils/phone";

export const authFieldDefinitions = {
  fullName: { minLength: 2, maxLength: 150, autoComplete: "name" },
  phone: {
    minLength: AUTH_CONSTANTS.localPhoneMinLength,
    maxLength: AUTH_CONSTANTS.localPhoneMaxLength,
    inputMode: "tel",
    autoComplete: "tel-national",
  },
  password: { minLength: 12, maxLength: 72, autoComplete: "new-password" },
  loginPassword: { minLength: 12, maxLength: 72, autoComplete: "current-password" },
  otp: { length: AUTH_CONSTANTS.otpLength, inputMode: "numeric", autoComplete: "one-time-code" },
} as const;

const localPhoneSchema = z
  .string()
  .min(AUTH_CONSTANTS.localPhoneMinLength, "validation.phoneMin")
  .max(AUTH_CONSTANTS.localPhoneMaxLength, "validation.phoneMax")
  .regex(/^\d+$/, "validation.phoneDigits");

const internationalPhoneSchema = z
  .string()
  .min(8, "validation.phoneMin")
  .max(16, "validation.phoneMax")
  .regex(/^\+[1-9]\d{7,14}$/, "validation.phoneInternational");

const passwordSchema = z
  .string()
  .min(12, "validation.passwordMin")
  .refine((value) => new TextEncoder().encode(value).length <= 72, "validation.passwordMax");
const passwordConfirmationSchema = z
  .string()
  .min(12, "validation.passwordConfirmationRequired")
  .refine((value) => new TextEncoder().encode(value).length <= 72, "validation.passwordMax");

const resetTokenSchema = z.string().regex(/^[A-Za-z0-9_-]{64}$/);
const opaqueRefreshTokenSchema = z.string().regex(/^[A-Za-z0-9_-]{64}$/);

export const registerSchema = z
  .object({
    fullName: z
      .string()
      .min(2, "validation.fullNameMin")
      .max(150, "validation.fullNameMax"),
    phone: localPhoneSchema,
    password: passwordSchema,
    passwordConfirmation: passwordConfirmationSchema,
  })
  .strict()
  .refine(
    (values) => values.password === values.passwordConfirmation,
    {
      path: ["passwordConfirmation"],
      message: "validation.passwordMismatch",
    },
  );

export const loginSchema = z.object({
  phone: localPhoneSchema,
  password: passwordSchema,
}).strict();

export const verifyOtpSchema = z.object({
  phone: internationalPhoneSchema,
  otp: z.string().regex(
    new RegExp(`^\\d{${AUTH_CONSTANTS.otpLength}}$`),
    "validation.otpDigits",
  ),
}).strict();

export const resendOtpSchema = z.object({
  phone: internationalPhoneSchema,
  purpose: z.enum([
    AUTH_CONSTANTS.purposes.register,
    AUTH_CONSTANTS.purposes.passwordReset,
  ]),
}).strict();

export const forgotPasswordSchema = z.object({
  phone: localPhoneSchema,
}).strict();

export const verifyResetOtpSchema = z.object({
  phone: internationalPhoneSchema,
  otp: z.string().regex(
    new RegExp(`^\\d{${AUTH_CONSTANTS.otpLength}}$`),
    "validation.otpDigits",
  ),
}).strict();

export const refreshTokenSchema = z.object({
  refreshToken: opaqueRefreshTokenSchema,
}).strict();

export const logoutSchema = z.object({
  refreshToken: opaqueRefreshTokenSchema.optional(),
}).strict();

export const resetPasswordSchema = z
  .object({
    resetToken: resetTokenSchema,
    password: passwordSchema,
    passwordConfirmation: passwordConfirmationSchema,
  })
  .strict()
  .refine(
    (values) => values.password === values.passwordConfirmation,
    {
      path: ["passwordConfirmation"],
      message: "validation.passwordMismatch",
    },
  );

export type RegisterFormValues = z.infer<typeof registerSchema>;
export type LoginFormValues = z.infer<typeof loginSchema>;
export type VerifyOtpFormValues = z.infer<typeof verifyOtpSchema>;
export type ForgotPasswordFormValues = z.infer<
  typeof forgotPasswordSchema
>;
export type ResetPasswordFormValues = z.infer<
  typeof resetPasswordSchema
>;
