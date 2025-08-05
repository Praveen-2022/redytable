import { useMutation, useQuery } from "@tanstack/react-query";
import { useAuthStore } from "@/lib/stores/auth-store";
import { useEffect } from "react";

// API functions
const authAPI = {
  signup: async (data: { name: string; phoneNumber: string }) => {
    const response = await fetch("/api/auth/signup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    return response.json();
  },

  verifyOtp: async (data: { phoneNumber: string; otp: string }) => {
    const response = await fetch("/api/auth/verify-signup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    return response.json();
  },

  sendLoginOtp: async (phoneNumber: string) => {
    const response = await fetch("/api/auth/send-login-otp", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ phoneNumber }),
    });
    return response.json();
  },

  login: async (data: { phoneNumber: string; otp: string }) => {
    const response = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    return response.json();
  },

  logout: async () => {
    const response = await fetch("/api/auth/logout", {
      method: "POST",
    });
    return response.json();
  },

  getMe: async () => {
    const response = await fetch("/api/auth/me", {
      method: "GET",
      credentials: "include",
    });
    return response.json();
  },
};

// Helper function to handle redirect after authentication
const handleAuthRedirect = (
  getRedirectPath: () => string | null,
  clearRedirectPath: () => void,
  getAuthReferrer: () => string | null,
  clearAuthReferrer: () => void
) => {
  const redirectPath = getRedirectPath();
  const authReferrer = getAuthReferrer();

  if (authReferrer === "/restaurant") {
    // If user was trying to access restaurant routes, redirect to dashboard
    window.location.href = "/restaurant/dashboard";
  } else if (redirectPath && redirectPath.startsWith("/restaurant")) {
    // If user came from /restaurant page, redirect to dashboard
    window.location.href = redirectPath;
  } else {
    // Otherwise redirect to home page (including when coming directly to /auth)
    window.location.href = "/";
  }

  // Clear the redirect path and referrer after use
  clearRedirectPath();
  clearAuthReferrer();
};

// React Query hooks
export const useSignup = () => {
  const { setOtpSent, setSignupStep } = useAuthStore();

  return useMutation({
    mutationFn: authAPI.signup,
    onSuccess: (data) => {
      if (data.success) {
        setOtpSent(true);
        setSignupStep("otp-sent");
      }
    },
  });
};

export const useVerifyOtp = () => {
  const {
    setUser,
    setAuthenticated,
    setOtpSent,
    setSignupStep,
    getRedirectPath,
    clearRedirectPath,
    getAuthReferrer,
    clearAuthReferrer,
  } = useAuthStore();

  return useMutation({
    mutationFn: authAPI.verifyOtp,
    onSuccess: (data) => {
      if (data.success) {
        setUser(data.data.user);
        setAuthenticated(true);
        setOtpSent(false);
        setSignupStep("completed");

        // Handle redirect after successful verification
        handleAuthRedirect(
          getRedirectPath,
          clearRedirectPath,
          getAuthReferrer,
          clearAuthReferrer
        );
      }
    },
  });
};

export const useSendLoginOtp = () => {
  const { setOtpSent } = useAuthStore();

  return useMutation({
    mutationFn: authAPI.sendLoginOtp,
    onSuccess: (data) => {
      if (data.success) {
        setOtpSent(true);
      }
    },
  });
};

export const useLogin = () => {
  const {
    setUser,
    setAuthenticated,
    setOtpSent,
    getRedirectPath,
    clearRedirectPath,
    getAuthReferrer,
    clearAuthReferrer,
  } = useAuthStore();

  return useMutation({
    mutationFn: authAPI.login,
    onSuccess: (data) => {
      if (data.success) {
        setUser(data.data.user);
        setAuthenticated(true);
        setOtpSent(false);

        // Handle redirect after successful login
        handleAuthRedirect(
          getRedirectPath,
          clearRedirectPath,
          getAuthReferrer,
          clearAuthReferrer
        );
      }
    },
  });
};

export const useLogout = () => {
  const { resetAuth } = useAuthStore();

  return useMutation({
    mutationFn: authAPI.logout,
    onSuccess: () => {
      resetAuth();
    },
  });
};

export const useMe = () => {
  const { setUser, setAuthenticated } = useAuthStore();

  const query = useQuery({
    queryKey: ["auth", "me"],
    queryFn: authAPI.getMe,
    retry: false,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  useEffect(() => {
    if (query.data?.success && query.data.data.isAuthenticated) {
      setUser(query.data.data.user);
      setAuthenticated(true);
    }
  }, [query.data, setUser, setAuthenticated]);

  return query;
};
