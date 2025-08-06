import { NextRequest } from "next/server";
import dbConnect from "@/lib/mongoose";
import { User } from "@/models/user.model";
import { Restaurant } from "@/models/restaurant.model";
import { successResponse, errorResponse } from "@/lib/api-response";

export async function GET(request: NextRequest) {
  try {
    await dbConnect();

    // Fetch all users with their restaurant information
    const users = await User.find({}).lean();

    // For each user, fetch their restaurants
    const usersWithRestaurants = await Promise.all(
      users.map(async (user: any) => {
        const restaurants = await Restaurant.find({ owner: user._id })
          .select("_id name isVerified")
          .lean();

        return {
          _id: user._id,
          name: user.name,
          phoneNumber: user.phoneNumber,
          isBlacklisted: user.isBlacklisted,
          isAdmin: user.isAdmin,
          isVerified: user.isVerified,
          createdAt: user.createdAt,
          restaurants: restaurants,
        };
      })
    );

    return successResponse(
      { users: usersWithRestaurants },
      "Users retrieved successfully"
    );
  } catch (error) {
    console.error("Error fetching users:", error);
    return errorResponse("Failed to fetch users", 500);
  }
}
