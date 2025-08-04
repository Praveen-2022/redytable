import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/mongoose";
import { User } from "@/models/user.model";
import {
  successResponse,
  errorResponse,
  validationErrorResponse,
  unauthorizedResponse,
} from "@/lib/api-response";
import { loginSchema, LoginInput } from "@/schemas/user.schema";
import { generateToken, setAuthCookies } from "@/lib/jwt";

/**
 * POST /api/auth/login
 * Step 2: Verify OTP and complete login process
 */
export async function POST(request: NextRequest) {
  console.log("🚀 POST /api/auth/login - Request started");

  try {
    await dbConnect();
    console.log("✅ Database connected");

    const body = await request.json();
    console.log("📥 Request body:", JSON.stringify(body, null, 2));

    // Validate input data
    console.log("🔍 Validating input data...");
    const validationResult = loginSchema.safeParse(body);
    if (!validationResult.success) {
      console.log("❌ Validation errors:", validationResult.error.issues);
      return validationErrorResponse(
        "Invalid login data",
        validationResult.error.issues
      );
    }

    const { phoneNumber, otp }: LoginInput = validationResult.data;
    console.log("✅ Validated data:", {
      phoneNumber,
      otp: otp.substring(0, 2) + "****",
    });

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

    // Verify OTP
    console.log("🔐 Verifying OTP...");
    console.log("🔐 User OTP:", user.otp);
    console.log("🔐 User OTP Expiry:", user.otpExpiry);
    console.log("🔐 Current Time:", new Date());
    console.log(
      "🔐 OTP Expired:",
      user.otpExpiry ? new Date() > user.otpExpiry : "No expiry set"
    );
    console.log("🔐 OTP Match:", user.otp === otp);
    console.log("🔐 Input OTP:", otp);

    if (!user.verifyOTP(otp)) {
      console.log("❌ OTP verification failed");
      return unauthorizedResponse("Invalid or expired OTP");
    }

    console.log("✅ OTP verified successfully");

    // Clear OTP after successful verification
    await user.clearOTP();

    // Generate JWT token
    console.log("🔑 Generating JWT token...");
    const token = generateToken({
      userId: user._id?.toString() || "",
      phoneNumber: user.phoneNumber,
      isAdmin: user.isAdmin,
    });

    // Create response
    const response = NextResponse.json(
      {
        success: true,
        data: {
          user: {
            _id: user._id,
            name: user.name,
            phoneNumber: user.phoneNumber,
            isAdmin: user.isAdmin,
            isVerified: user.isVerified,
          },
          message: "Login successful",
        },
        statusCode: 200,
      },
      { status: 200 }
    );

    // Set authentication cookies
    setAuthCookies(
      response,
      token,
      user._id?.toString() || "",
      user.phoneNumber,
      user.isAdmin
    );

    console.log("✅ Login completed successfully");
    return response;
  } catch (error) {
    console.error("💥 POST /api/auth/login error:", error);
    console.error(
      "💥 Error stack:",
      error instanceof Error ? error.stack : "No stack trace"
    );
    return errorResponse("Login failed", 500);
  }
}
