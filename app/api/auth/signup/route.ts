import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/mongoose";
import { User } from "@/models/user.model";
import {
  successResponse,
  errorResponse,
  validationErrorResponse,
} from "@/lib/api-response";
import { createUserSchema, CreateUserInput } from "@/schemas/user.schema";
import { whatsappService } from "@/lib/whatsapp";

/**
 * POST /api/auth/signup
 * Step 1: Create user with name and phone number, send OTP
 */
export async function POST(request: NextRequest) {
  console.log("🚀 POST /api/auth/signup - Request started");

  try {
    console.log("📡 Connecting to database...");
    await dbConnect();
    console.log("✅ Database connected successfully");

    const body = await request.json();
    console.log("📥 Request body:", JSON.stringify(body, null, 2));

    // Validate input data
    console.log("🔍 Validating input data...");
    const validationResult = createUserSchema.safeParse(body);
    console.log(
      "📋 Validation result:",
      validationResult.success ? "✅ Valid" : "❌ Invalid"
    );

    if (!validationResult.success) {
      console.log("❌ Validation errors:", validationResult.error.issues);
      return validationErrorResponse(
        "Invalid signup data",
        validationResult.error.issues
      );
    }

    const { name, phoneNumber }: CreateUserInput = validationResult.data;
    console.log("✅ Validated data:", { name, phoneNumber });

    // Check if user already exists
    console.log("🔍 Checking if user already exists...");
    const existingUser = await User.findOne({ phoneNumber });
    console.log(
      "👤 Existing user check:",
      existingUser ? "Found" : "Not found"
    );

    if (existingUser) {
      console.log("❌ User already exists:", existingUser._id);
      return errorResponse("User already exists. Please login instead.", 409);
    }

    // Generate 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    console.log("🔐 Generated OTP:", otp);

    // Create new user with isVerified: false
    console.log("👤 Creating new user...");
    const newUser = new User({
      name,
      phoneNumber,
      cartCount: 0,
      orders: [],
      isBlacklisted: false,
      isAdmin: false,
      isVerified: false,
    });

    // Set OTP for verification
    console.log("🔐 Setting OTP for user...");
    await newUser.setOTP(otp);
    console.log("✅ OTP set successfully, expiry:", newUser.otpExpiry);

    // Send OTP via WhatsApp (or mock if not configured)
    console.log("📱 Sending OTP via WhatsApp...");
    const otpSent = await whatsappService.sendOTP(phoneNumber, otp, "signup");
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
        "User created successfully. Please verify your phone number with the OTP sent to your WhatsApp.";
    } else if (!isConfigured) {
      message =
        "User created successfully. Please check the console for OTP and verify your phone number.";
    } else {
      message =
        "User created successfully. Please check your WhatsApp for OTP or contact support if not received.";
    }

    const responseData = {
      message,
      userId: newUser._id,
      otpSent,
      whatsappConfigured: isConfigured,
      // Include OTP in response for testing when not configured (remove in production)
      otp:
        !isConfigured && process.env.NODE_ENV === "development"
          ? otp
          : undefined,
    };

    console.log("✅ Signup successful, response data:", {
      userId: newUser._id,
      otpSent,
      whatsappConfigured: isConfigured,
      hasOtpInResponse: !!responseData.otp,
    });

    return successResponse(responseData, "Signup initiated successfully", 201);
  } catch (error) {
    console.error("💥 POST /api/auth/signup error:", error);
    console.error(
      "💥 Error stack:",
      error instanceof Error ? error.stack : "No stack trace"
    );
    return errorResponse("Failed to create user", 500);
  }
}
