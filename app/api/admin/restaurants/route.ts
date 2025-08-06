import { NextRequest } from "next/server";
import dbConnect from "@/lib/mongoose";
import { Restaurant } from "@/models/restaurant.model";
import { User } from "@/models/user.model";
import { successResponse, errorResponse } from "@/lib/api-response";

export async function GET(request: NextRequest) {
  try {
    await dbConnect();

    // Fetch all restaurants with owner information
    const restaurants = await Restaurant.find({})
      .populate("owner", "name phoneNumber")
      .lean();

    const restaurantsWithOwner = restaurants.map((restaurant: any) => ({
      _id: restaurant._id,
      name: restaurant.name,
      restaurantAddress: restaurant.restaurantAddress,
      phoneNumber: restaurant.phoneNumber,
      whatsappNumber: restaurant.whatsappNumber,
      timing: restaurant.timing,
      isVerified: restaurant.isVerified,
      isBlacklisted: restaurant.isBlacklisted,
      rejectionReason: restaurant.rejectionReason,
      createdAt: restaurant.createdAt,
      owner: restaurant.owner,
      fssaiPhotoSrc: restaurant.fssaiPhotoSrc,
      panCardPhotoSrc: restaurant.panCardPhotoSrc,
    }));

    return successResponse(
      { restaurants: restaurantsWithOwner },
      "Restaurants retrieved successfully"
    );
  } catch (error) {
    console.error("Error fetching restaurants:", error);
    return errorResponse("Failed to fetch restaurants", 500);
  }
}
