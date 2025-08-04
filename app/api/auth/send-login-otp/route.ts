import { NextRequest } from "next/server";
import dbConnect from "@/lib/mongoose";
import { User } from "@/models/user.model";
import {
  successResponse,
  errorResponse,
  validationErrorResponse,
  unauthorizedResponse,
} from "@/lib/api-response";
import { sendOtpSchema, SendOtpInput } from "@/schemas/user.schema";
import { whatsappService } from "@/lib/whatsapp";

/**
 * POST /api/auth/send-login-otp
 * Step 1: Send OTP for login
 */
export async function POST(request: NextRequest) {
  console.log("🚀 POST /api/auth/send-login-otp - Request started");

  try {
    await dbConnect();
    console.log("✅ Database connected");

    const body = await request.json();
    console.log("📥 Request body:", JSON.stringify(body, null, 2));

    // Validate input data
    console.log("🔍 Validating input data...");
    const validationResult = sendOtpSchema.safeParse(body);
    if (!validationResult.success) {
      console.log("❌ Validation errors:", validationResult.error.issues);
      return validationErrorResponse(
        "Invalid phone number",
        validationResult.error.issues
      );
    }

    const { phoneNumber }: SendOtpInput = validationResult.data;
    console.log("✅ Validated phone number:", phoneNumber);

    // Find user by phone number
    console.log("🔍 Finding user...");
    const user = await User.findOne({ phoneNumber });

    if (!user) {
      console.log("❌ User not found");
      return unauthorizedResponse("User not found. Please signup first.");
    }

    // Check if user is blacklisted
    if (user.isBlacklisted) {
      console.log("❌ User is blacklisted");
      return unauthorizedResponse("User is blacklisted");
    }

    // Check if user is verified
    if (!user.isVerified) {
      console.log("❌ User not verified");
      return unauthorizedResponse(
        "Please complete your signup verification first"
      );
    }

    // Generate 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    console.log("🔐 Generated OTP:", otp);

    // Set OTP for verification
    console.log("🔐 Setting OTP for user...");
    await user.setOTP(otp);
    console.log("✅ OTP set successfully, expiry:", user.otpExpiry);

    // Verify OTP was set correctly
    const updatedUser = await User.findOne({ phoneNumber });
    console.log("🔐 Verification - User OTP after save:", updatedUser?.otp);
    console.log(
      "🔐 Verification - User OTP Expiry after save:",
      updatedUser?.otpExpiry
    );

    // Send OTP via WhatsApp (or mock if not configured)
    console.log("📱 Sending OTP via WhatsApp...");
    const otpSent = await whatsappService.sendOTP(phoneNumber, otp, "login");
    const isConfigured = whatsappService.isConfigured();
    console.log("📱 WhatsApp service status:", {
      isConfigured,
      otpSent,
      phoneNumber,
    });

    // Determine response message based on configuration status
    let message: string;
    if (isConfigured && otpSent) {
      message =
        "OTP sent successfully to your WhatsApp. Please verify to login.";
    } else if (!isConfigured) {
      message =
        "OTP sent successfully. Please check the console for OTP and verify to login.";
    } else {
      message =
        "OTP sent successfully. Please check your WhatsApp or contact support if not received.";
    }

    console.log("✅ Login OTP sent successfully");

    return successResponse(
      {
        message,
        phoneNumber,
        otpSent,
        whatsappConfigured: isConfigured,
      },
      "Login OTP sent successfully"
    );
  } catch (error) {
    console.error("💥 POST /api/auth/send-login-otp error:", error);
    console.error(
      "💥 Error stack:",
      error instanceof Error ? error.stack : "No stack trace"
    );
    return errorResponse("Failed to send login OTP", 500);
  }
}
