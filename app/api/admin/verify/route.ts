import { NextRequest } from "next/server";
import dbConnect from "@/lib/mongoose";
import { Restaurant } from "@/models/restaurant.model";
import {
  successResponse,
  errorResponse,
  validationErrorResponse,
  notFoundResponse,
  unauthorizedResponse,
} from "@/lib/api-response";
import { verifyAdminAuth } from "@/lib/admin-auth";
import { z } from "zod";

// Schema for restaurant verification
const verifyRestaurantSchema = z.object({
  restaurantId: z
    .string()
    .regex(/^[0-9a-fA-F]{24}$/, "Invalid restaurant ID format"),
  action: z.enum(["verify", "reject"]),
  reason: z.string().optional(), // Optional reason for rejection
});

/**
 * GET /api/admin/verify
 * Get all restaurants that need verification (pending or rejected)
 */
export async function GET(request: NextRequest) {
  try {
    // Verify admin authentication
    const authResult = await verifyAdminAuth(request);
    if (!authResult.success) {
      return authResult.error;
    }

    await dbConnect();

    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status"); // "pending" or "rejected"
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "10");
    const skip = (page - 1) * limit;

    // Build query based on status parameter
    let query: any = {};

    if (status === "rejected") {
      query.isVerified = "rejected";
    } else {
      // Default: get pending restaurants
      query.isVerified = "pending";
    }

    // Exclude blacklisted restaurants
    query.isBlacklisted = { $ne: true };

    // Get restaurants with pagination
    const restaurants = await Restaurant.find(query)
      .select("-items -orders")
      .populate("owner", "name phoneNumber")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean();

    // Get total count for pagination
    const total = await Restaurant.countDocuments(query);

    return successResponse(
      {
        restaurants,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit),
        },
      },
      `Retrieved ${restaurants.length} ${status || "pending"} restaurants`
    );
  } catch (error) {
    console.error("GET /api/admin/verify error:", error);
    return errorResponse("Failed to fetch restaurants for verification", 500);
  }
}

/**
 * PUT /api/admin/verify
 * Verify or reject a restaurant
 */
export async function PUT(request: NextRequest) {
  try {
    // Verify admin authentication
    const authResult = await verifyAdminAuth(request);
    if (!authResult.success) {
      return authResult.error;
    }

    await dbConnect();

    const body = await request.json();

    // Validate input data
    const validationResult = verifyRestaurantSchema.safeParse(body);
    if (!validationResult.success) {
      return validationErrorResponse(
        "Invalid verification data",
        validationResult.error.issues
      );
    }

    const { restaurantId, action, reason } = validationResult.data;

    // Find the restaurant
    const restaurant = await Restaurant.findById(restaurantId)
      .select("-items -orders")
      .populate("owner", "name phoneNumber")
      .lean();

    if (!restaurant) {
      return notFoundResponse("Restaurant not found");
    }

    // Check if restaurant is already verified (can't change verified status)
    if (restaurant.isVerified === "verified") {
      return errorResponse(
        "Restaurant is already verified and cannot be changed",
        400
      );
    }

    // Update restaurant verification status
    const updateData: any = {
      isVerified: action === "verify" ? "verified" : "rejected",
      $currentDate: { updatedAt: true },
    };

    // Add rejection reason if rejecting
    if (action === "reject") {
      if (reason) {
        updateData.rejectionReason = reason;
      } else {
        updateData.rejectionReason = "No reason provided";
      }
    } else {
      // Clear rejection reason when verifying
      updateData.rejectionReason = undefined;
    }

    const updatedRestaurant = await Restaurant.findByIdAndUpdate(
      restaurantId,
      updateData,
      {
        new: true,
        runValidators: true,
      }
    )
      .select("-items -orders")
      .populate("owner", "name phoneNumber")
      .lean();

    if (!updatedRestaurant) {
      return notFoundResponse("Restaurant not found");
    }

    const actionText = action === "verify" ? "verified" : "rejected";
    return successResponse(
      updatedRestaurant,
      `Restaurant ${actionText} successfully`
    );
  } catch (error) {
    console.error("PUT /api/admin/verify error:", error);
    return errorResponse(
      "Failed to update restaurant verification status",
      500
    );
  }
}
