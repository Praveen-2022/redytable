import { create } from "zustand";
import { persist } from "zustand/middleware";

// Types
export interface User {
  _id: string;
  name: string;
  phoneNumber: string;
  isAdmin: boolean;
  isVerified: boolean;
  isBlacklisted: boolean;
  cartCount: number;
  orders: string[];
  createdAt?: Date;
  updatedAt?: Date;
}

export interface SignupData {
  name: string;
  phoneNumber: string;
}

export interface OtpVerificationData {
  phoneNumber: string;
  otp: string;
}

export interface LoginData {
  phoneNumber: string;
  otp: string;
}

// Auth Store Interface
interface AuthState {
  // State
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  otpSent: boolean;
  signupStep: "initial" | "otp-sent" | "completed";
  redirectPath: string | null;
  authReferrer: string | null;

  // Actions
  signup: (data: SignupData) => Promise<{ success: boolean; message: string }>;
  verifyOtp: (
    data: OtpVerificationData
  ) => Promise<{ success: boolean; message: string }>;
  sendLoginOtp: (
    phoneNumber: string
  ) => Promise<{ success: boolean; message: string }>;
  login: (data: LoginData) => Promise<{ success: boolean; message: string }>;
  logout: () => void;
  clearError: () => void;
  setUser: (user: User) => void;
  checkAuth: () => Promise<void>;
  resetAuthState: () => void;
  setAuthenticated: (isAuthenticated: boolean) => void;
  setOtpSent: (otpSent: boolean) => void;
  setSignupStep: (step: "initial" | "otp-sent" | "completed") => void;
  resetAuth: () => void;
  setRedirectPath: (path: string | null) => void;
  getRedirectPath: () => string | null;
  clearRedirectPath: () => void;
  setAuthReferrer: (referrer: string | null) => void;
  getAuthReferrer: () => string | null;
  clearAuthReferrer: () => void;
}

// Auth Store Implementation
export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      // Initial State
      user: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,
      otpSent: false,
      signupStep: "initial",
      redirectPath: null,
      authReferrer: null,

      // Actions
      signup: async (data: SignupData) => {
        set({ isLoading: true, error: null });

        try {
          const response = await fetch("/api/auth/signup", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify(data),
          });

          const result = await response.json();

          if (!response.ok) {
            throw new Error(result.message || "Signup failed");
          }

          set({
            isLoading: false,
            otpSent: true,
            signupStep: "otp-sent",
            error: null,
          });

          return { success: true, message: result.message };
        } catch (error) {
          const errorMessage =
            error instanceof Error ? error.message : "Signup failed";
          set({
            isLoading: false,
            error: errorMessage,
          });
          return { success: false, message: errorMessage };
        }
      },

      verifyOtp: async (data: OtpVerificationData) => {
        set({ isLoading: true, error: null });

        try {
          const response = await fetch("/api/auth/verify-signup", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify(data),
          });

          const result = await response.json();

          if (!response.ok) {
            throw new Error(result.message || "OTP verification failed");
          }

          set({
            user: result.data.user,
            isAuthenticated: true,
            isLoading: false,
            otpSent: false,
            signupStep: "completed",
            error: null,
          });

          return { success: true, message: result.data.message };
        } catch (error) {
          const errorMessage =
            error instanceof Error ? error.message : "OTP verification failed";
          set({
            isLoading: false,
            error: errorMessage,
          });
          return { success: false, message: errorMessage };
        }
      },

      sendLoginOtp: async (phoneNumber: string) => {
        set({ isLoading: true, error: null });

        try {
          const response = await fetch("/api/auth/send-login-otp", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({ phoneNumber }),
          });

          const result = await response.json();

          if (!response.ok) {
            throw new Error(result.message || "Failed to send OTP");
          }

          set({
            isLoading: false,
            otpSent: true,
            error: null,
          });

          return { success: true, message: result.message };
        } catch (error) {
          const errorMessage =
            error instanceof Error ? error.message : "Failed to send OTP";
          set({
            isLoading: false,
            error: errorMessage,
          });
          return { success: false, message: errorMessage };
        }
      },

      login: async (data: LoginData) => {
        set({ isLoading: true, error: null });

        try {
          const response = await fetch("/api/auth/login", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify(data),
          });

          const result = await response.json();

          if (!response.ok) {
            throw new Error(result.message || "Login failed");
          }

          set({
            user: result.data.user,
            isAuthenticated: true,
            isLoading: false,
            otpSent: false,
            error: null,
          });

          return { success: true, message: result.data.message };
        } catch (error) {
          const errorMessage =
            error instanceof Error ? error.message : "Login failed";
          set({
            isLoading: false,
            error: errorMessage,
          });
          return { success: false, message: errorMessage };
        }
      },

      logout: async () => {
        try {
          await fetch("/api/auth/logout", {
            method: "POST",
          });
        } catch (error) {
          console.error("Logout error:", error);
        }

        set({
          user: null,
          isAuthenticated: false,
          isLoading: false,
          error: null,
          otpSent: false,
          signupStep: "initial",
        });
      },

      clearError: () => {
        set({ error: null });
      },

      setUser: (user: User) => {
        set({
          user,
          isAuthenticated: true,
        });
      },

      checkAuth: async () => {
        try {
          const response = await fetch("/api/auth/me", {
            method: "GET",
            credentials: "include",
          });

          const result = await response.json();

          if (response.ok && result.data.isAuthenticated) {
            set({
              user: result.data.user,
              isAuthenticated: true,
            });
          } else {
            set({
              user: null,
              isAuthenticated: false,
            });
          }
        } catch (error) {
          console.error("Auth check error:", error);
          set({
            user: null,
            isAuthenticated: false,
          });
        }
      },

      resetAuthState: () => {
        set({
          otpSent: false,
          signupStep: "initial",
          error: null,
        });
      },

      setAuthenticated: (isAuthenticated: boolean) => {
        set({ isAuthenticated });
      },

      setOtpSent: (otpSent: boolean) => {
        set({ otpSent });
      },

      setSignupStep: (signupStep: "initial" | "otp-sent" | "completed") => {
        set({ signupStep });
      },

      resetAuth: () => {
        set({
          user: null,
          isAuthenticated: false,
          isLoading: false,
          error: null,
          otpSent: false,
          signupStep: "initial",
          redirectPath: null,
          authReferrer: null,
        });
      },

      setRedirectPath: (path: string | null) => {
        set({ redirectPath: path });
      },

      getRedirectPath: () => {
        return get().redirectPath;
      },

      clearRedirectPath: () => {
        set({ redirectPath: null });
      },

      setAuthReferrer: (referrer: string | null) => {
        set({ authReferrer: referrer });
      },

      getAuthReferrer: () => {
        return get().authReferrer;
      },

      clearAuthReferrer: () => {
        set({ authReferrer: null });
      },
    }),
    {
      name: "auth-storage", // unique name for localStorage key
      partialize: (state) => ({
        user: state.user,
        isAuthenticated: state.isAuthenticated,
        redirectPath: state.redirectPath,
        authReferrer: state.authReferrer,
      }), // only persist these fields
    }
  )
);
