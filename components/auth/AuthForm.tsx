"use client";
import React, { useState, useEffect } from "react";
import { useAuthStore } from "@/lib/stores/auth-store";
import { useRedirectPath } from "@/hooks/useRedirectPath";
import { useSearchParams } from "next/navigation";
import OtpForm from "./OtpForm";

const AuthForm: React.FC = () => {
  const [mode, setMode] = useState<"signup" | "login">("signup");
  const [showOtp, setShowOtp] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    phoneNumber: "",
  });

  const searchParams = useSearchParams();

  const {
    signup,
    sendLoginOtp,
    isLoading,
    error,
    clearError,
    resetAuthState,
    isAuthenticated,
  } = useAuthStore();

  const {
    getRedirectPath,
    clearRedirectPath,
    getAuthReferrer,
    clearAuthReferrer,
    setAuthReferrer,
  } = useRedirectPath();

  useEffect(() => {
    // Reset form when mode changes
    setFormData({ name: "", phoneNumber: "" });
    setShowOtp(false);
    clearError();
  }, [mode, clearError]);

  useEffect(() => {
    // Reset auth state when component mounts
    resetAuthState();

    // Check for referrer in URL parameters
    const urlReferrer = searchParams.get("referrer");
    if (urlReferrer) {
      console.log("🔍 AuthForm: Found referrer in URL params:", urlReferrer);
      setAuthReferrer(urlReferrer);
    }
  }, [resetAuthState, searchParams, setAuthReferrer]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    clearError();

    if (mode === "signup") {
      if (!formData.name.trim() || !formData.phoneNumber.trim()) {
        return;
      }

      const result = await signup({
        name: formData.name.trim(),
        phoneNumber: formData.phoneNumber.trim(),
      });

      if (result.success) {
        setShowOtp(true);
      }
    } else {
      if (!formData.phoneNumber.trim()) {
        return;
      }

      const result = await sendLoginOtp(formData.phoneNumber.trim());

      if (result.success) {
        setShowOtp(true);
      }
    }
  };

  const handleOtpSuccess = () => {
    // Get the redirect path and referrer from store
    const redirectPath = getRedirectPath();
    const authReferrer = getAuthReferrer();

    console.log("🔍 AuthForm handleOtpSuccess: redirectPath:", redirectPath);
    console.log("🔍 AuthForm handleOtpSuccess: authReferrer:", authReferrer);

    if (redirectPath && redirectPath.startsWith("/restaurant")) {
      // If user was trying to access restaurant routes, redirect to dashboard
      console.log(
        "🔍 AuthForm: Redirecting to /restaurant/dashboard (from protected route)"
      );
      window.location.href = "/restaurant/dashboard";
    } else if (authReferrer === "/restaurant") {
      // If user came from /restaurant page, redirect to dashboard
      console.log(
        "🔍 AuthForm: Redirecting to /restaurant/dashboard (from /restaurant)"
      );
      window.location.href = "/restaurant/dashboard";
    } else {
      // Otherwise redirect to home page (including when coming directly to /auth)
      console.log("🔍 AuthForm: Redirecting to / (home page)");
      window.location.href = "/";
    }

    // Clear the redirect path and referrer after use
    clearRedirectPath();
    clearAuthReferrer();
  };

  const handleBackFromOtp = () => {
    setShowOtp(false);
    clearError();
  };

  if (showOtp) {
    return (
      <OtpForm
        phoneNumber={formData.phoneNumber}
        mode={mode}
        onBack={handleBackFromOtp}
        onSuccess={handleOtpSuccess}
      />
    );
  }

  return (
    <div className="bg-white rounded-lg p-8 shadow-lg max-w-md w-full">
      {/* Mode Toggle */}
      <div className="flex mb-6 bg-gray-100 rounded-lg p-1">
        <button
          type="button"
          onClick={() => setMode("signup")}
          className={`flex-1 py-2 px-4 rounded-md font-medium transition-colors ${
            mode === "signup"
              ? "bg-[#2E1A58] text-white"
              : "text-gray-600 hover:text-gray-800"
          }`}
        >
          Signup
        </button>
        <button
          type="button"
          onClick={() => setMode("login")}
          className={`flex-1 py-2 px-4 rounded-md font-medium transition-colors ${
            mode === "login"
              ? "bg-[#2E1A58] text-white"
              : "text-gray-600 hover:text-gray-800"
          }`}
        >
          Login
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {mode === "signup" && (
          <div>
            <label className="block text-[#2E1A58] font-medium mb-2">
              Name
            </label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleInputChange}
              placeholder="Name"
              className="w-full px-3 py-2 border border-[#2E1A58] rounded-md bg-white focus:outline-none focus:ring-2 focus:ring-[#2E1A58]"
              required
            />
          </div>
        )}

        <div>
          <label className="block text-[#2E1A58] font-medium mb-2">
            Mobile No.
          </label>
          <input
            type="tel"
            name="phoneNumber"
            value={formData.phoneNumber}
            onChange={handleInputChange}
            placeholder="Mobile no."
            pattern="[0-9]{10}"
            maxLength={10}
            className="w-full px-3 py-2 border border-[#2E1A58] rounded-md bg-white focus:outline-none focus:ring-2 focus:ring-[#2E1A58]"
            required
          />
        </div>

        {error && (
          <div className="text-red-500 text-sm text-center">{error}</div>
        )}

        <button
          type="submit"
          disabled={
            isLoading ||
            (mode === "signup" ? !formData.name.trim() : false) ||
            !formData.phoneNumber.trim()
          }
          className="w-full bg-[#2E1A58] text-white py-3 px-4 rounded-md font-medium hover:bg-[#1a0f3a] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isLoading ? "Sending..." : mode === "signup" ? "Signup" : "Send OTP"}
        </button>

        <div className="text-center text-sm text-gray-600">
          {mode === "signup" ? (
            <>
              Already have an account?{" "}
              <button
                type="button"
                onClick={() => setMode("login")}
                className="text-[#2E1A58] font-semibold hover:underline"
              >
                Login
              </button>
            </>
          ) : (
            <>
              Don't have an account?{" "}
              <button
                type="button"
                onClick={() => setMode("signup")}
                className="text-[#2E1A58] font-semibold hover:underline"
              >
                Signup
              </button>
            </>
          )}
        </div>
      </form>

      {/* Brand */}
      <div className="mt-8 text-center">
        <div className="text-[#2E1A58] font-bold text-xl">Redytable</div>
      </div>
    </div>
  );
};

export default AuthForm;
