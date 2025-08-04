import { NextRequest } from "next/server";
import dbConnect from "@/lib/mongoose";
import { User } from "@/models/user.model";
import { Restaurant } from "@/models/restaurant.model";
import {
  successResponse,
  errorResponse,
  validationErrorResponse,
  notFoundResponse,
} from "@/lib/api-response";
import {
  blacklistUserSchema,
  blacklistRestaurantSchema,
  adminUserSchema,
  BlacklistUserInput,
  BlacklistRestaurantInput,
  AdminUserInput,
} from "@/schemas";
import { verifyAdminAuth } from "@/lib/admin-auth";

/**
 * GET /api/admin/blacklist
 * Get blacklisted users and restaurants (admin only)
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
    const type = searchParams.get("type"); // 'users', 'restaurants', or 'all'
    const limit = parseInt(searchParams.get("limit") || "50");
    const page = parseInt(searchParams.get("page") || "1");

    const skip = (page - 1) * limit;
    let result: any = {};

    if (type === "users" || type === "all") {
      const blacklistedUsers = await User.find({ isBlacklisted: true })
        .select("name phoneNumber isBlacklisted createdAt")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean();

      const totalUsers = await User.countDocuments({ isBlacklisted: true });

      result.users = {
        data: blacklistedUsers,
        pagination: {
          page,
          limit,
          total: totalUsers,
          pages: Math.ceil(totalUsers / limit),
        },
      };
    }

    if (type === "restaurants" || type === "all") {
      const blacklistedRestaurants = await Restaurant.find({
        isBlacklisted: true,
      })
        .select("name owner phoneNumber isBlacklisted createdAt")
        .populate("owner", "name phoneNumber")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean();

      const totalRestaurants = await Restaurant.countDocuments({
        isBlacklisted: true,
      });

      result.restaurants = {
        data: blacklistedRestaurants,
        pagination: {
          page,
          limit,
          total: totalRestaurants,
          pages: Math.ceil(totalRestaurants / limit),
        },
      };
    }

    return successResponse(result, "Blacklist data retrieved successfully");
  } catch (error) {
    console.error("GET /api/admin/blacklist error:", error);
    return errorResponse("Failed to fetch blacklist data", 500);
  }
}

/**
 * POST /api/admin/blacklist
 * Blacklist a user or restaurant (admin only)
 */
export async function POST(request: NextRequest) {
  try {
    // Verify admin authentication
    const authResult = await verifyAdminAuth(request);
    if (!authResult.success) {
      return authResult.error;
    }

    await dbConnect();

    const body = await request.json();
    const { searchParams } = new URL(request.url);
    const type = searchParams.get("type"); // 'user' or 'restaurant'
    const id = searchParams.get("id"); // user ID or restaurant ID

    if (!type || !["user", "restaurant"].includes(type)) {
      return validationErrorResponse("type must be 'user' or 'restaurant'");
    }

    if (!id) {
      return validationErrorResponse("id is required");
    }

    if (type === "user") {
      const validationResult = blacklistUserSchema.safeParse(body);
      if (!validationResult.success) {
        return validationErrorResponse(
          "Invalid blacklist data",
          validationResult.error.issues
        );
      }

      const { isBlacklisted } = validationResult.data;
      const user = await User.findByIdAndUpdate(
        id,
        {
          isBlacklisted,
          $currentDate: { updatedAt: true },
        },
        {
          new: true,
          runValidators: true,
        }
      )
        .select("name phoneNumber isBlacklisted updatedAt")
        .lean();

      if (!user) {
        return notFoundResponse("User not found");
      }

      const actionText = isBlacklisted ? "blacklisted" : "unblacklisted";
      return successResponse(user, `User ${actionText} successfully`);
    }

    if (type === "restaurant") {
      const validationResult = blacklistRestaurantSchema.safeParse(body);
      if (!validationResult.success) {
        return validationErrorResponse(
          "Invalid blacklist data",
          validationResult.error.issues
        );
      }

      const { isBlacklisted } = validationResult.data;
      const restaurant = await Restaurant.findByIdAndUpdate(
        id,
        {
          isBlacklisted,
          $currentDate: { updatedAt: true },
        },
        {
          new: true,
          runValidators: true,
        }
      )
        .select("name owner phoneNumber isBlacklisted updatedAt")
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

    return errorResponse("Invalid type specified", 400);
  } catch (error) {
    console.error("POST /api/admin/blacklist error:", error);
    return errorResponse("Failed to update blacklist status", 500);
  }
}
