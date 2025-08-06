import { NextRequest } from "next/server";
import dbConnect from "@/lib/mongoose";
import { Restaurant } from "@/models/restaurant.model";
import {
  successResponse,
  errorResponse,
  notFoundResponse,
} from "@/lib/api-response";

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ restaurantId: string }> }
) {
  try {
    await dbConnect();

    const { restaurantId } = await params;
    const body = await request.json();
    const { isBlacklisted } = body;

    if (typeof isBlacklisted !== "boolean") {
      return errorResponse("isBlacklisted must be a boolean", 400);
    }

    const restaurant = await Restaurant.findById(restaurantId);
    if (!restaurant) {
      return notFoundResponse("Restaurant not found");
    }

    // Update blacklist status
    restaurant.isBlacklisted = isBlacklisted;
    await restaurant.save();

    return successResponse(
      {
        restaurantId: restaurant._id,
        isBlacklisted: restaurant.isBlacklisted,
      },
      `Restaurant ${
        isBlacklisted ? "blacklisted" : "unblacklisted"
      } successfully`
    );
  } catch (error) {
    console.error("Error updating restaurant blacklist status:", error);
    return errorResponse("Failed to update restaurant blacklist status", 500);
  }
}
