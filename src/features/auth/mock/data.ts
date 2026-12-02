import type { AuthSession, LoginRequest, OtpSentResponse, PasswordResetTokenResponse, ResetPasswordResponse } from "../types/auth.types";

export const mockLoginCredentials: Pick<LoginRequest, "phone" | "password"> = {
  phone: "+963912345678",
  password: "KanzDemo2026!",
};

export const mockAuthSession: AuthSession = {
  accessToken: "mock-access-token",
  refreshToken: "abcdefghijklmnopqrstuvwxyz0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ_-",
  expiresIn: 900,
  refreshExpiresIn: 604800,
};

export const mockOtpSent: OtpSentResponse = {
  message: "OTP sent successfully",
  expiresIn: 300,
  resendAvailableIn: 60,
};

export const mockResetToken: PasswordResetTokenResponse = {
  resetToken: "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ_abcdefghijklmnopqrstuvwxyz0",
  expiresIn: 300,
};

export const mockResetPassword: ResetPasswordResponse = {
  revokedSessions: 1,
};
