import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/mongoose";
import { User } from "@/models/user.model";
import { Restaurant } from "@/models/restaurant.model";
import { successResponse, errorResponse } from "@/lib/api-response";

export async function GET(request: NextRequest) {
  try {
    await dbConnect();

    // Get counts for different statistics
    const [
      totalUsers,
      totalRestaurants,
      pendingVerifications,
      blacklistedUsers,
      blacklistedRestaurants,
    ] = await Promise.all([
      User.countDocuments(),
      Restaurant.countDocuments(),
      Restaurant.countDocuments({ isVerified: "pending" }),
      User.countDocuments({ isBlacklisted: true }),
      Restaurant.countDocuments({ isBlacklisted: true }),
    ]);

    return successResponse(
      {
        totalUsers,
        totalRestaurants,
        pendingVerifications,
        blacklistedUsers,
        blacklistedRestaurants,
      },
      "Admin statistics retrieved successfully"
    );
  } catch (error) {
    console.error("Error fetching admin stats:", error);
    return errorResponse("Failed to fetch admin statistics", 500);
  }
}
