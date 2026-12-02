
import type { ApiSuccess } from "../../../shared/api/api.types";
import { SYRIA_PHONE_PREFIX } from "../../../shared/utils/phone";

export type ApiResponse<T> = ApiSuccess<T>;

export interface RegisterRequest {
  fullName: string;
  phone: string;
  password: string;
  passwordConfirmation: string;
}

export interface LoginRequest {
  phone: string;
  password: string;
}

export interface VerifyOtpRequest {
  phone: string;
  otp: string;
}

export type OtpPurpose = "REGISTER" | "PASSWORD_RESET";

export const AUTH_CONSTANTS = {
  otpLength: 6,
  resendCooldownSeconds: 60,
  phoneCountryCode: SYRIA_PHONE_PREFIX,
  localPhoneMinLength: 4,
  localPhoneMaxLength: 26,
  purposes: {
    register: "REGISTER",
    passwordReset: "PASSWORD_RESET",
  } as const,
  navigationStateKeys: {
    phone: "phone",
    purpose: "purpose",
    resendAvailableIn: "resendAvailableIn",
    passwordResetSucceeded: "passwordResetSucceeded",
  } as const,
} as const;

export interface ResendOtpRequest {
  phone: string;
  purpose: OtpPurpose;
}

export interface ForgotPasswordRequest {
  phone: string;
}

export interface ResetPasswordOtpRequest {
  phone: string;
  otp: string;
}

export interface ResetPasswordRequest {
  resetToken: string;
  password: string;
  passwordConfirmation: string;
}

export interface ResetPasswordResponse {
  revokedSessions: number;
}

export interface AuthUser {
  id: string;
  fullName: string;
  phone: string;
  status: "ACTIVE" | "SUSPENDED" | "DELETED";
  phoneVerifiedAt: string | null;
  provider: { id: string } | null;
}

export interface AuthSession {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
  refreshExpiresIn: number;
}

export interface OtpSentResponse {
  message: string;
  phone?: string;
  expiresIn: number;
  resendAvailableIn: number;
}

export interface PasswordResetTokenResponse {
  resetToken: string;
  expiresIn: number;
}

export interface MessageResponse {
  message: string;
}

export interface LogoutResponse {
  loggedOut: boolean;
}

export interface RefreshTokenRequest {
  refreshToken: string;
}

export interface LogoutRequest {
  refreshToken?: string;
}
