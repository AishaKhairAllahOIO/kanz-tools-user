
import { axiosClient, unwrap } from "@shared/api/AxiosClient";
import type { ApiSuccess } from "@shared/api/api.types";
import {
  loginBodySchema,
  logoutResultSchema,
  logoutBodySchema,
  otpIssuanceSchema,
  otpSubmissionBodySchema,
  phoneSubmissionBodySchema,
  passwordResetResultSchema,
  refreshBodySchema,
  registerBodySchema,
  resendBodySchema,
  resetPasswordBodySchema,
  resetGrantSchema,
  sessionPairSchema,
} from "../schemas/auth.schema";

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
    otpIssuanceSchema.parse(unwrap(
      await axiosClient.post<ApiSuccess<OtpSentResponse>>(
        AUTH_ENDPOINTS.REGISTER,
        registerBodySchema.parse(payload),
      ),
    )),

  verifyOtp: async (payload: VerifyOtpRequest) =>
    sessionPairSchema.parse(unwrap(
      await axiosClient.post<ApiSuccess<AuthSession>>(
        AUTH_ENDPOINTS.VERIFY_OTP,
        otpSubmissionBodySchema.parse(payload),
      ),
    )),

  resendOtp: async (payload: ResendOtpRequest) =>
    otpIssuanceSchema.parse(unwrap(
      await axiosClient.post<ApiSuccess<OtpSentResponse>>(
        AUTH_ENDPOINTS.RESEND_OTP,
        resendBodySchema.parse(payload),
      ),
    )),

  login: async (payload: LoginRequest) =>
    sessionPairSchema.parse(unwrap(
      await axiosClient.post<ApiSuccess<AuthSession>>(
        AUTH_ENDPOINTS.LOGIN,
        loginBodySchema.parse(payload),
      ),
    )),

  forgotPassword: async (payload: ForgotPasswordRequest) =>
    otpIssuanceSchema.parse(unwrap(
      await axiosClient.post<ApiSuccess<OtpSentResponse>>(
        AUTH_ENDPOINTS.FORGOT_PASSWORD,
        phoneSubmissionBodySchema.parse(payload),
      ),
    )),

  verifyResetOtp: async (payload: ResetPasswordOtpRequest) =>
    resetGrantSchema.parse(unwrap(
      await axiosClient.post<ApiSuccess<PasswordResetTokenResponse>>(
        AUTH_ENDPOINTS.VERIFY_RESET_OTP,
        otpSubmissionBodySchema.parse(payload),
      ),
    )),

  resetPassword: async (payload: ResetPasswordRequest) =>
    passwordResetResultSchema.parse(unwrap(
      await axiosClient.post<ApiSuccess<ResetPasswordResponse>>(
        AUTH_ENDPOINTS.RESET_PASSWORD,
        resetPasswordBodySchema.parse(payload),
      ),
    )),

  refreshToken: async (payload: RefreshTokenRequest) =>
    sessionPairSchema.parse(unwrap(
      await axiosClient.post<ApiSuccess<AuthSession>>(
        AUTH_ENDPOINTS.REFRESH_TOKEN,
        refreshBodySchema.parse(payload),
      ),
    )),

  logout: async (payload: LogoutRequest) =>
    logoutResultSchema.parse(unwrap(
      await axiosClient.post<ApiSuccess<LogoutResponse>>(
        AUTH_ENDPOINTS.LOGOUT,
        logoutBodySchema.parse(payload),
      ),
    )),
};

import { selectApi } from "@shared/api/selectApi";

export const authApi = selectApi(authApiReal, () => import("../mock/api.mock").then((m) => m.authApiMock));
