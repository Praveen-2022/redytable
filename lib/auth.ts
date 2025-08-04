import { NextRequest } from "next/server";
import { User } from "@/models/user.model";
import { Restaurant } from "@/models/restaurant.model";
import { unauthorizedResponse } from "./api-response";

/**
 * Middleware to verify restaurant owner authentication
 * This is a basic implementation - in production, you'd want JWT tokens or session-based auth
 */
export async function verifyRestaurantOwner(
  request: NextRequest,
  restaurantId?: string
) {
  try {
    // In a real implementation, you'd get the user ID from JWT token or session
    // For now, we'll use a header for demonstration
    const userId = request.headers.get("x-user-id");

    if (!userId) {
      return { error: unauthorizedResponse("User ID required") };
    }

    // Verify user exists
    const user = await User.findById(userId);
    if (!user) {
      return { error: unauthorizedResponse("User not found") };
    }

    // If restaurantId is provided, verify ownership
    if (restaurantId) {
      const restaurant = await Restaurant.findOne({
        _id: restaurantId,
        owner: userId,
      });

      if (!restaurant) {
        return {
          error: unauthorizedResponse("Restaurant not found or access denied"),
        };
      }
    }

    return { user };
  } catch (error) {
    console.error("Auth verification error:", error);
    return { error: unauthorizedResponse("Authentication failed") };
  }
}

/**
 * Middleware to verify item ownership
 */
export async function verifyItemOwnership(
  request: NextRequest,
  itemId: string
) {
  try {
    const userId = request.headers.get("x-user-id");

    if (!userId) {
      return { error: unauthorizedResponse("User ID required") };
    }

    // Check if item belongs to a restaurant owned by this user
    const restaurant = await Restaurant.findOne({
      owner: userId,
      items: itemId,
    });

    if (!restaurant) {
      return { error: unauthorizedResponse("Item not found or access denied") };
    }

    return { restaurant };
  } catch (error) {
    console.error("Item ownership verification error:", error);
    return { error: unauthorizedResponse("Authentication failed") };
  }
}
