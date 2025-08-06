import React, { useState, useEffect } from "react";
import OtpInput from "./OtpInput";
import { useVerifyOtp, useLogin, useSendLoginOtp } from "@/hooks/useAuth";

interface OtpFormProps {
  phoneNumber: string;
  mode: "signup" | "login";
  onBack: () => void;
  onSuccess: () => void;
}

const OtpForm: React.FC<OtpFormProps> = ({
  phoneNumber,
  mode,
  onBack,
  onSuccess,
}) => {
  const [otp, setOtp] = useState("");
  const [timeLeft, setTimeLeft] = useState(30);
  const [canResend, setCanResend] = useState(false);

  const verifyOtpMutation = useVerifyOtp();
  const loginMutation = useLogin();
  const sendLoginOtpMutation = useSendLoginOtp();

  const isLoading =
    verifyOtpMutation.isPending ||
    loginMutation.isPending ||
    sendLoginOtpMutation.isPending;
  const error =
    verifyOtpMutation.error?.message ||
    loginMutation.error?.message ||
    sendLoginOtpMutation.error?.message;

  useEffect(() => {
    if (timeLeft > 0) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(timer);
    } else {
      setCanResend(true);
    }
  }, [timeLeft]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (otp.length !== 6) return;

    if (mode === "signup") {
      await verifyOtpMutation.mutateAsync({ phoneNumber, otp });
    } else {
      await loginMutation.mutateAsync({ phoneNumber, otp });
    }
  };

  const handleResend = async () => {
    if (!canResend) return;

    await sendLoginOtpMutation.mutateAsync(phoneNumber);

    if (sendLoginOtpMutation.isSuccess) {
      setTimeLeft(30);
      setCanResend(false);
      setOtp("");
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}.${secs
      .toString()
      .padStart(2, "0")}`;
  };

  return (
    <div className="bg-white rounded-lg p-8 shadow-lg max-w-md w-full">
      <h2 className="text-2xl font-bold text-[#2E1A58] mb-4 text-center">
        OTP Verification
      </h2>

      <p className="text-gray-600 text-center mb-6">
        OTP has been sent to +91 {phoneNumber} via SMS
      </p>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <OtpInput
            value={otp}
            onChange={setOtp}
            length={6}
            disabled={isLoading}
          />
        </div>

        {error && (
          <div className="text-red-500 text-sm text-center">{error}</div>
        )}

        <div className="text-center space-y-2">
          <div className="text-[#2E1A58] font-semibold">
            {formatTime(timeLeft)}
          </div>
          <div className="text-sm text-gray-600">
            Didn't get OTP?{" "}
            <button
              type="button"
              onClick={handleResend}
              disabled={!canResend || isLoading}
              className="text-[#2E1A58] font-semibold hover:underline disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Resend
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={otp.length !== 6 || isLoading}
          className="w-full bg-[#2E1A58] text-white py-3 px-4 rounded-md font-medium hover:bg-[#1a0f3a] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isLoading ? "Verifying..." : "Confirm"}
        </button>

        <button
          type="button"
          onClick={onBack}
          disabled={isLoading}
          className="w-full text-[#2E1A58] py-2 px-4 rounded-md font-medium hover:bg-gray-50 transition-colors disabled:opacity-50"
        >
          Back
        </button>
      </form>
    </div>
  );
};

export default OtpForm;
