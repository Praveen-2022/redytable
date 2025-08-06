import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/mongoose";
import { Restaurant } from "@/models/restaurant.model";
import {
  successResponse,
  errorResponse,
  validationErrorResponse,
  notFoundResponse,
} from "@/lib/api-response";
import {
  createRestaurantSchema,
  updateRestaurantSchema,
  blacklistRestaurantSchema,
  CreateRestaurantInput,
  UpdateRestaurantInput,
  BlacklistRestaurantInput,
} from "@/schemas/restaurant.schema";
import { verifyRestaurantOwnerAuth } from "@/lib/admin-auth";
import {
  handleMultipleFileUploads,
  handleOptionalFileUploads,
  validateRequiredFiles,
  extractFormData,
} from "@/lib/file-upload";

/**
 * GET /api/restaurant/data
 * Fetch restaurant data by owner ID or restaurant ID
 */
export async function GET(request: NextRequest) {
  try {
    await dbConnect();

    const { searchParams } = new URL(request.url);
    const ownerId = searchParams.get("ownerId");
    const restaurantId = searchParams.get("restaurantId");
    const includeBlacklisted =
      searchParams.get("includeBlacklisted") === "true";

    if (!ownerId && !restaurantId) {
      return validationErrorResponse(
        "Either ownerId or restaurantId is required"
      );
    }

    let query: any = {};

    if (restaurantId) {
      query._id = restaurantId;
    } else if (ownerId) {
      query.owner = ownerId;
    }

    // Exclude blacklisted restaurants unless explicitly requested
    if (!includeBlacklisted) {
      query.isBlacklisted = { $ne: true };
    }

    const restaurant = await Restaurant.findOne(query)
      .select("-items -orders") // Exclude items and orders as requested
      .populate("owner", "name phoneNumber")
      .lean();

    if (!restaurant) {
      return notFoundResponse("Restaurant not found");
    }

    return successResponse(
      restaurant,
      "Restaurant data retrieved successfully"
    );
  } catch (error) {
    console.error("GET /api/restaurant/data error:", error);
    return errorResponse("Failed to fetch restaurant data", 500);
  }
}

/**
 * POST /api/restaurant/data
 * Create a new restaurant with file uploads
 */
export async function POST(request: NextRequest) {
  console.log("🚀 POST /api/restaurant/data - Request started");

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

    // Check if restaurant already exists for this owner
    console.log("🔍 Checking for existing restaurant...");
    const existingRestaurant = await Restaurant.findOne({
      owner: authResult.data.userId,
    });

    if (existingRestaurant) {
      console.log(
        "❌ Restaurant already exists for owner:",
        existingRestaurant.isVerified
      );

      if (existingRestaurant.isVerified === "rejected") {
        return errorResponse(
          "You have a rejected restaurant. Please use the reapply endpoint to update your details and resubmit for verification.",
          409
        );
      } else if (existingRestaurant.isVerified === "pending") {
        return errorResponse(
          "You already have a restaurant pending verification. Please wait for admin review.",
          409
        );
      } else if (existingRestaurant.isVerified === "verified") {
        return errorResponse(
          "You already have a verified restaurant. Cannot create multiple restaurants.",
          409
        );
      }
    }

    // Create new restaurant
    console.log("👤 Creating new restaurant...");
    const restaurant = new Restaurant({
      ...restaurantData,
      owner: authResult.data.userId, // Use authenticated user's ID
      items: [],
      orders: [],
      isBlacklisted: false,
    });

    await restaurant.save();
    console.log("✅ Restaurant saved successfully:", restaurant._id);

    const savedRestaurant = await Restaurant.findById(restaurant._id)
      .select("-items -orders")
      .populate("owner", "name phoneNumber")
      .lean();

    console.log("✅ Restaurant creation completed successfully");

    return successResponse(
      savedRestaurant,
      "Restaurant created successfully",
      201
    );
  } catch (error) {
    console.error("💥 POST /api/restaurant/data error:", error);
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

    return errorResponse("Failed to create restaurant", 500);
  }
}

/**
 * PUT /api/restaurant/data
 * Update restaurant data
 */
export async function PUT(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const restaurantId = searchParams.get("restaurantId");
    const action = searchParams.get("action"); // 'update' or 'blacklist'

    if (!restaurantId) {
      return validationErrorResponse("restaurantId is required");
    }

    if (action === "blacklist") {
      // Only admins can blacklist restaurants
      const authResult = await verifyRestaurantOwnerAuth(request, restaurantId);
      if (!authResult.success) {
        return authResult.error;
      }

      // Check if user is admin
      if (!authResult.data.isAdmin) {
        return errorResponse(
          "Admin access required for blacklist operations",
          403
        );
      }

      await dbConnect();

      // Handle blacklist management - this still uses JSON
      const body = await request.json();
      const validationResult = blacklistRestaurantSchema.safeParse(body);
      if (!validationResult.success) {
        return validationErrorResponse(
          "Invalid blacklist data",
          validationResult.error.issues
        );
      }

      const { isBlacklisted } = validationResult.data;
      const restaurant = await Restaurant.findByIdAndUpdate(
        restaurantId,
        {
          isBlacklisted,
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

      if (!restaurant) {
        return notFoundResponse("Restaurant not found");
      }

      const actionText = isBlacklisted ? "blacklisted" : "unblacklisted";
      return successResponse(
        restaurant,
        `Restaurant ${actionText} successfully`
      );
    }

    // Handle regular updates - verify restaurant ownership
    const authResult = await verifyRestaurantOwnerAuth(request, restaurantId);
    if (!authResult.success) {
      return authResult.error;
    }

    await dbConnect();

    // Check if request has files (FormData) or is JSON
    const contentType = request.headers.get("content-type") || "";
    let updateData: UpdateRestaurantInput;

    console.log("🔍 Content-Type:", contentType);
    console.log("🔍 Is FormData:", contentType.includes("multipart/form-data"));

    if (contentType.includes("multipart/form-data")) {
      // Handle FormData with file uploads
      console.log("📝 Processing FormData update request");

      const formData = await request.formData();
      console.log(
        "📝 FormData entries:",
        Array.from(formData.entries()).map(([key, value]) => [
          key,
          typeof value,
        ])
      );

      // Handle optional file uploads
      let fileUrls;
      try {
        fileUrls = await handleOptionalFileUploads(formData);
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

      // Add file URLs if new files were uploaded
      if (fileUrls.fssaiPhotoSrc) {
        body.fssaiPhotoSrc = fileUrls.fssaiPhotoSrc.secure_url;
      }
      if (fileUrls.panCardPhotoSrc) {
        body.panCardPhotoSrc = fileUrls.panCardPhotoSrc.secure_url;
      }

      console.log("📝 Parsed FormData:", body);

      // Validate input data
      const validationResult = updateRestaurantSchema.safeParse(body);
      if (!validationResult.success) {
        console.log("❌ Validation errors:", validationResult.error.issues);
        return validationErrorResponse(
          "Invalid restaurant data",
          validationResult.error.issues
        );
      }

      updateData = validationResult.data;
    } else {
      // Handle JSON data (no file uploads)
      console.log("📝 Processing JSON update request");
      const body = await request.json();
      console.log("📝 JSON body:", body);

      const validationResult = updateRestaurantSchema.safeParse(body);
      if (!validationResult.success) {
        console.log("❌ Validation errors:", validationResult.error.issues);
        return validationErrorResponse(
          "Invalid restaurant data",
          validationResult.error.issues
        );
      }

      updateData = validationResult.data;
    }

    // Find and update restaurant
    const restaurant = await Restaurant.findByIdAndUpdate(
      restaurantId,
      {
        $set: {
          ...updateData,
          isVerified: "pending", // Reset to pending when details are updated
          rejectionReason: undefined, // Clear any previous rejection reason
        },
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

    if (!restaurant) {
      return notFoundResponse("Restaurant not found");
    }

    return successResponse(
      restaurant,
      "Restaurant updated successfully. Your application has been resubmitted for verification."
    );
  } catch (error) {
    console.error("PUT /api/restaurant/data error:", error);

    // Handle duplicate key errors
    if (error instanceof Error && error.message.includes("duplicate key")) {
      return errorResponse(
        "Restaurant with this information already exists",
        409
      );
    }

    return errorResponse("Failed to update restaurant", 500);
  }
}
