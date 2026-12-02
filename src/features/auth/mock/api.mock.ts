import type {
  ForgotPasswordRequest,
  LoginRequest,
  LogoutRequest,
  LogoutResponse,
  OtpSentResponse,
  PasswordResetTokenResponse,
  RefreshTokenRequest,
  RegisterRequest,
  ResendOtpRequest,
  ResetPasswordRequest,
  ResetPasswordResponse,
  AuthSession,
  VerifyOtpRequest,
  ResetPasswordOtpRequest,
} from "../types/auth.types";
import { API_ERROR_CODES, ApiError } from "../../../shared/api/axiosError";
import { mockAuthSession, mockLoginCredentials, mockOtpSent, mockResetPassword, mockResetToken } from "./data";

const mockForgotPasswordResponse: OtpSentResponse = {
  message: "If this phone number is eligible, an OTP will be sent.",
  expiresIn: 300,
  resendAvailableIn: 60,
};

const delay = <T>(value: T): Promise<T> =>
  new Promise((resolve) => window.setTimeout(() => resolve(value), 150));

export const authApiMock = {
  register: async (payload: RegisterRequest): Promise<OtpSentResponse> => { void payload; return delay({ ...mockOtpSent }); },
  verifyOtp: async (payload: VerifyOtpRequest): Promise<AuthSession> => { void payload; return delay({ ...mockAuthSession }); },
  resendOtp: async (payload: ResendOtpRequest): Promise<OtpSentResponse> => { void payload; return delay({ ...mockOtpSent, resendAvailableIn: 60 }); },
  login: async (payload: LoginRequest): Promise<AuthSession> => {
    await delay(null);
    if (payload.phone !== mockLoginCredentials.phone || payload.password !== mockLoginCredentials.password) {
      throw new ApiError({
        kind: "http",
        status: 401,
        code: API_ERROR_CODES.INVALID_CREDENTIALS,
        message: "Invalid phone number or password.",
      });
    }
    return { ...mockAuthSession };
  },
  forgotPassword: async (payload: ForgotPasswordRequest): Promise<OtpSentResponse> => { void payload; return delay({ ...mockForgotPasswordResponse }); },
  verifyResetOtp: async (payload: ResetPasswordOtpRequest): Promise<PasswordResetTokenResponse> => { void payload; return delay({ ...mockResetToken }); },
  resetPassword: async (payload: ResetPasswordRequest): Promise<ResetPasswordResponse> => { void payload; return delay({ ...mockResetPassword }); },
  refreshToken: async (payload: RefreshTokenRequest): Promise<AuthSession> => {
    void payload;
    return delay({
      ...mockAuthSession,
      accessToken: "mock-access-token-refreshed",
      refreshToken: "abcdefghijklmnopqrstuvwxyz0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ_-",
    });
  },
  logout: async (payload: LogoutRequest): Promise<LogoutResponse> => { void payload; return delay({ loggedOut: true }); },
};
