
import { z } from "zod";
import { AUTH_CONSTANTS } from "../types/auth.types";

export { toInternationalPhone } from "@shared/utils/phone";

export const authFieldDefinitions = {
  fullName: { minLength: 2, maxLength: 150, autoComplete: "name" },
  phone: {
    minLength: AUTH_CONSTANTS.localPhoneMinLength,
    maxLength: AUTH_CONSTANTS.localPhoneMaxLength,
    inputMode: "tel",
    autoComplete: "tel-national",
  },
  password: { minLength: 12, maxLength: 72, autoComplete: "new-password" },
  loginPassword: { minLength: 1, maxLength: 72, autoComplete: "current-password" },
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
const loginPasswordSchema = z
  .string()
  .min(1, "validation.passwordRequired")
  .max(72, "validation.passwordMax");

const resetTokenSchema = z.string().regex(/^[A-Za-z0-9_-]{64}$/);
const opaqueRefreshTokenSchema = z.string().regex(/^[A-Za-z0-9_-]{64}$/);
const internationalPhoneBodySchema = z.string().regex(/^\+[1-9]\d{7,14}$/);

export const registerBodySchema = z.object({
  phone: internationalPhoneBodySchema,
  fullName: z.string().min(2).max(150),
  password: passwordSchema,
  passwordConfirmation: passwordConfirmationSchema,
}).strict();

export const loginBodySchema = z.object({
  phone: internationalPhoneBodySchema,
  password: loginPasswordSchema,
}).strict();

export const otpSubmissionBodySchema = z.object({
  phone: internationalPhoneBodySchema,
  otp: z.string().regex(/^\d{6}$/),
}).strict();

export const resendBodySchema = z.object({
  phone: internationalPhoneBodySchema,
  purpose: z.enum(["REGISTER", "PASSWORD_RESET"]),
}).strict();

export const phoneSubmissionBodySchema = z.object({
  phone: internationalPhoneBodySchema,
}).strict();

export const resetPasswordBodySchema = z.object({
  resetToken: resetTokenSchema,
  password: passwordSchema,
  passwordConfirmation: passwordConfirmationSchema,
}).strict();

export const refreshBodySchema = z.object({
  refreshToken: opaqueRefreshTokenSchema,
}).strict();

export const logoutBodySchema = z.object({
  refreshToken: opaqueRefreshTokenSchema.optional(),
}).strict();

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
  password: loginPasswordSchema,
}).strict();

export const verifyOtpSchema = z.object({
  phone: internationalPhoneSchema,
  otp: z.string().regex(
    new RegExp(`^\\d{${AUTH_CONSTANTS.otpLength}}$`),
    "validation.otpDigits",
  ),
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

export const otpIssuanceSchema = z.object({
  message: z.string(),
  expiresIn: z.number().int(),
  resendAvailableIn: z.number().int(),
}).strict();

export const sessionPairSchema = z.object({
  accessToken: z.string(),
  refreshToken: z.string(),
  expiresIn: z.number().int(),
  refreshExpiresIn: z.number().int(),
}).strict();

export const resetGrantSchema = z.object({
  resetToken: z.string(),
  expiresIn: z.number().int(),
}).strict();

export const passwordResetResultSchema = z.object({
  revokedSessions: z.number().int(),
}).strict();

export const logoutResultSchema = z.object({
  loggedOut: z.boolean(),
}).strict();

export type RegisterFormValues = z.infer<typeof registerSchema>;
export type LoginFormValues = z.infer<typeof loginSchema>;
export type VerifyOtpFormValues = z.infer<typeof verifyOtpSchema>;
export type ForgotPasswordFormValues = z.infer<
  typeof forgotPasswordSchema
>;
export type ResetPasswordFormValues = z.infer<
  typeof resetPasswordSchema
>;
