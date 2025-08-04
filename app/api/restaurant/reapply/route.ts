import { NextRequest } from "next/server";
import dbConnect from "@/lib/mongoose";
import { Restaurant } from "@/models/restaurant.model";
import {
  successResponse,
  errorResponse,
  validationErrorResponse,
  notFoundResponse,
} from "@/lib/api-response";
import { verifyRestaurantOwnerAuth } from "@/lib/admin-auth";
import {
  createRestaurantSchema,
  CreateRestaurantInput,
} from "@/schemas/restaurant.schema";
import {
  handleMultipleFileUploads,
  validateRequiredFiles,
  extractFormData,
} from "@/lib/file-upload";

/**
 * POST /api/restaurant/reapply
 * Reapply for restaurant verification after rejection
 */
export async function POST(request: NextRequest) {
  console.log("🚀 POST /api/restaurant/reapply - Request started");

  try {
    // Verify user authentication
    const authResult = await verifyRestaurantOwnerAuth(request);
    if (!authResult.success) {
      console.log("❌ Authentication failed:", authResult.error);
      return authResult.error;
    }

    console.log("✅ User authenticated:", authResult.data.userId);

    await dbConnect();
    console.log("✅ Database connected");

    // Check if user has a rejected restaurant
    const existingRestaurant = await Restaurant.findOne({
      owner: authResult.data.userId,
      isVerified: "rejected",
    });

    if (!existingRestaurant) {
      console.log("❌ No rejected restaurant found for user");
      return errorResponse(
        "No rejected restaurant found. Please create a new restaurant first.",
        404
      );
    }

    console.log("✅ Found rejected restaurant:", existingRestaurant._id);

    // Parse form data
    const formData = await request.formData();
    console.log("📝 Form data received");

    // Validate required files
    console.log("🔍 Validating required files...");
    const fileErrors = validateRequiredFiles(formData);
    if (fileErrors.length > 0) {
      console.log("❌ File validation errors:", fileErrors);
      return validationErrorResponse(
        "File validation failed",
        fileErrors.map((error) => ({ message: error }))
      );
    }

    // Handle file uploads to Cloudinary
    console.log("📁 Uploading files to Cloudinary...");
    let fileUrls;
    try {
      fileUrls = await handleMultipleFileUploads(formData);
      console.log("✅ Files uploaded successfully:", fileUrls);
    } catch (uploadError) {
      console.error("❌ File upload error:", uploadError);
      return errorResponse(
        "File upload failed: " + (uploadError as Error).message,
        400
      );
    }

    // Extract form data excluding files
    const body = extractFormData(formData);

    // Add file URLs to body
    body.fssaiPhotoSrc = fileUrls.fssaiPhotoSrc.secure_url;
    body.panCardPhotoSrc = fileUrls.panCardPhotoSrc.secure_url;

    console.log("📝 Parsed form data:", body);

    // Validate input data
    console.log("🔍 Validating restaurant data...");
    const validationResult = createRestaurantSchema.safeParse(body);
    if (!validationResult.success) {
      console.log("❌ Validation errors:", validationResult.error.issues);
      return validationErrorResponse(
        "Invalid restaurant data",
        validationResult.error.issues
      );
    }

    const restaurantData: CreateRestaurantInput = validationResult.data;
    console.log("✅ Restaurant data validated");

    // Update the existing rejected restaurant
    console.log("👤 Updating rejected restaurant...");
    const updatedRestaurant = await Restaurant.findByIdAndUpdate(
      existingRestaurant._id,
      {
        ...restaurantData,
        isVerified: "pending", // Reset to pending for re-verification
        rejectionReason: undefined, // Clear rejection reason
        $currentDate: { updatedAt: true },
      },
      {
        new: true,
        runValidators: true,
      }
    )
      .select("-items -orders")
      .populate("owner", "name phoneNumber")
      .lean();

    if (!updatedRestaurant) {
      console.log("❌ Failed to update restaurant");
      return errorResponse("Failed to update restaurant", 500);
    }

    console.log("✅ Restaurant reapplication completed successfully");

    return successResponse(
      updatedRestaurant,
      "Restaurant reapplication submitted successfully. Awaiting admin verification.",
      200
    );
  } catch (error) {
    console.error("💥 POST /api/restaurant/reapply error:", error);
    console.error(
      "💥 Error stack:",
      error instanceof Error ? error.stack : "No stack trace"
    );

    // Handle duplicate key errors
    if (error instanceof Error && error.message.includes("duplicate key")) {
      return errorResponse(
        "Restaurant with this information already exists",
        409
      );
    }

    return errorResponse("Failed to reapply restaurant", 500);
  }
}

/**
 * GET /api/restaurant/reapply
 * Get reapplication status for user's restaurant
 */
export async function GET(request: NextRequest) {
  try {
    // Verify user authentication
    const authResult = await verifyRestaurantOwnerAuth(request);
    if (!authResult.success) {
      return authResult.error;
    }

    await dbConnect();

    // Find user's restaurant
    const restaurant = await Restaurant.findOne({
      owner: authResult.data.userId,
    })
      .select("-items -orders")
      .populate("owner", "name phoneNumber")
      .lean();

    if (!restaurant) {
      return notFoundResponse("No restaurant found for this user");
    }

    return successResponse(
      {
        restaurant,
        canReapply: restaurant.isVerified === "rejected",
        status: restaurant.isVerified,
        rejectionReason: restaurant.rejectionReason,
      },
      "Restaurant status retrieved successfully"
    );
  } catch (error) {
    console.error("GET /api/restaurant/reapply error:", error);
    return errorResponse("Failed to get restaurant status", 500);
  }
}
