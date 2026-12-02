
import { axiosClient, unwrap } from "../../../shared/api/axiosClient";
import type { ApiSuccess } from "../../../shared/api/api.types";

import { AUTH_ENDPOINTS } from "./auth.endpoints";

import type {
  RegisterRequest,
  LoginRequest,
  VerifyOtpRequest,
  ResendOtpRequest,
  ForgotPasswordRequest,
  ResetPasswordOtpRequest,
  ResetPasswordRequest,
  AuthSession,
  OtpSentResponse,
  PasswordResetTokenResponse,
  ResetPasswordResponse,
  LogoutResponse,
  LogoutRequest,
  RefreshTokenRequest,
} from "../types/auth.types";

export const authApiReal = {
  register: async (payload: RegisterRequest) =>
    unwrap(
      await axiosClient.post<ApiSuccess<OtpSentResponse>>(
        AUTH_ENDPOINTS.REGISTER,
        payload,
      ),
    ),

  verifyOtp: async (payload: VerifyOtpRequest) =>
    unwrap(
      await axiosClient.post<ApiSuccess<AuthSession>>(
        AUTH_ENDPOINTS.VERIFY_OTP,
        payload,
      ),
    ),

  resendOtp: async (payload: ResendOtpRequest) =>
    unwrap(
      await axiosClient.post<ApiSuccess<OtpSentResponse>>(
        AUTH_ENDPOINTS.RESEND_OTP,
        payload,
      ),
    ),

  login: async (payload: LoginRequest) =>
    unwrap(
      await axiosClient.post<ApiSuccess<AuthSession>>(
        AUTH_ENDPOINTS.LOGIN,
        payload,
      ),
    ),

  forgotPassword: async (payload: ForgotPasswordRequest) =>
    unwrap(
      await axiosClient.post<ApiSuccess<OtpSentResponse>>(
        AUTH_ENDPOINTS.FORGOT_PASSWORD,
        payload,
      ),
    ),

  verifyResetOtp: async (payload: ResetPasswordOtpRequest) =>
    unwrap(
      await axiosClient.post<ApiSuccess<PasswordResetTokenResponse>>(
        AUTH_ENDPOINTS.VERIFY_RESET_OTP,
        payload,
      ),
    ),

  resetPassword: async (payload: ResetPasswordRequest) =>
    unwrap(
      await axiosClient.post<ApiSuccess<ResetPasswordResponse>>(
        AUTH_ENDPOINTS.RESET_PASSWORD,
        payload,
      ),
    ),

  refreshToken: async (payload: RefreshTokenRequest) =>
    unwrap(
      await axiosClient.post<ApiSuccess<AuthSession>>(
        AUTH_ENDPOINTS.REFRESH_TOKEN,
        payload,
      ),
    ),

  logout: async (payload: LogoutRequest) =>
    unwrap(
      await axiosClient.post<ApiSuccess<LogoutResponse>>(
        AUTH_ENDPOINTS.LOGOUT,
        payload,
      ),
    ),
};

import { USE_MOCK } from "../../../shared/config/env";
import { authApiMock } from "../mock/api.mock";

export const authApi = USE_MOCK ? authApiMock : authApiReal;
