import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/mongoose";
import { User } from "@/models/user.model";
import {
  successResponse,
  errorResponse,
  validationErrorResponse,
  unauthorizedResponse,
} from "@/lib/api-response";
import {
  otpVerificationSchema,
  OtpVerificationInput,
} from "@/schemas/user.schema";
import { generateToken, setAuthCookies } from "@/lib/jwt";

/**
 * POST /api/auth/verify-signup
 * Step 2: Verify OTP and complete signup process
 */
export async function POST(request: NextRequest) {
  console.log("🚀 POST /api/auth/verify-signup - Request started");

  try {
    await dbConnect();
    console.log("✅ Database connected");

    // Log request headers to debug content type
    console.log("📋 Request headers:", {
      "content-type": request.headers.get("content-type"),
      "content-length": request.headers.get("content-length"),
    });

    // Get the raw text first to debug
    const rawBody = await request.text();
    console.log("📥 Raw request body:", rawBody);

    let body;
    try {
      body = JSON.parse(rawBody);
      console.log("✅ JSON parsed successfully:", body);
    } catch (parseError) {
      console.error("❌ JSON parse error:", parseError);
      console.error("❌ Raw body that failed to parse:", rawBody);
      return errorResponse("Invalid JSON format in request body", 400);
    }

    // Validate input data
    console.log("🔍 Validating input data...");
    const validationResult = otpVerificationSchema.safeParse(body);
    if (!validationResult.success) {
      console.log("❌ Validation errors:", validationResult.error.issues);
      return validationErrorResponse(
        "Invalid verification data",
        validationResult.error.issues
      );
    }

    const { phoneNumber, otp }: OtpVerificationInput = validationResult.data;
    console.log("✅ Validated data:", {
      phoneNumber,
      otp: otp.substring(0, 2) + "****",
    });

    // Find the unverified user
    console.log("🔍 Finding unverified user...");
    const user = await User.findOne({
      phoneNumber,
      isVerified: false,
      otp: { $exists: true },
      otpExpiry: { $gt: new Date() },
    });

    if (!user) {
      console.log("❌ No valid OTP found for phone number:", phoneNumber);
      return unauthorizedResponse(
        "No valid OTP found. Please request OTP first or check if you've already verified your account."
      );
    }

    console.log("✅ User found:", user._id);

    // Verify OTP
    console.log("🔐 Verifying OTP...");
    if (!user.verifyOTP(otp)) {
      console.log("❌ OTP verification failed");
      return unauthorizedResponse("Invalid or expired OTP");
    }

    console.log("✅ OTP verified successfully");

    // Mark user as verified and clear OTP
    console.log("✅ Marking user as verified...");
    await user.markAsVerified();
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
          message: "Signup verification successful",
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

    console.log("✅ Signup verification completed successfully");
    return response;
  } catch (error) {
    console.error("💥 POST /api/auth/verify-signup error:", error);
    console.error(
      "💥 Error stack:",
      error instanceof Error ? error.stack : "No stack trace"
    );
    return errorResponse("Signup verification failed", 500);
  }
}
