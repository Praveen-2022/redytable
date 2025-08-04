import { NextRequest } from "next/server";
import dbConnect from "@/lib/mongoose";
import { User } from "@/models/user.model";
import {
  getTokenFromRequest,
  verifyToken,
  getUserInfoFromRequest,
} from "@/lib/jwt";
import { unauthorizedResponse, forbiddenResponse } from "@/lib/api-response";

export interface AdminAuthResult {
  user: any;
  userId: string;
  phoneNumber: string;
  isAdmin: boolean;
}

/**
 * Middleware to verify admin authentication
 * Checks both JWT token and admin status
 */
export async function verifyAdminAuth(request: NextRequest): Promise<
  | {
      success: true;
      data: AdminAuthResult;
    }
  | {
      success: false;
      error: any;
    }
> {
  try {
    await dbConnect();

    // Get token from request
    const token = getTokenFromRequest(request);
    if (!token) {
      return {
        success: false,
        error: unauthorizedResponse("Authentication token required"),
      };
    }

    // Verify JWT token
    const decodedToken = verifyToken(token);
    if (!decodedToken) {
      return {
        success: false,
        error: unauthorizedResponse("Invalid or expired token"),
      };
    }

    // Get user info from cookies as backup
    const cookieInfo = getUserInfoFromRequest(request);

    // Verify user exists and is not blacklisted
    const user = await User.findById(decodedToken.userId)
      .select("name phoneNumber isAdmin isBlacklisted isVerified")
      .lean();

    if (!user) {
      return {
        success: false,
        error: unauthorizedResponse("User not found"),
      };
    }

    if (user.isBlacklisted) {
      return {
        success: false,
        error: forbiddenResponse("User is blacklisted"),
      };
    }

    if (!user.isVerified) {
      return {
        success: false,
        error: forbiddenResponse("User account not verified"),
      };
    }

    // Verify admin status
    if (!user.isAdmin) {
      return {
        success: false,
        error: forbiddenResponse("Admin access required"),
      };
    }

    // Verify phone number matches
    if (user.phoneNumber !== decodedToken.phoneNumber) {
      return {
        success: false,
        error: unauthorizedResponse("Token mismatch"),
      };
    }

    return {
      success: true,
      data: {
        user,
        userId: decodedToken.userId,
        phoneNumber: decodedToken.phoneNumber,
        isAdmin: decodedToken.isAdmin,
      },
    };
  } catch (error) {
    console.error("Admin auth verification error:", error);
    return {
      success: false,
      error: unauthorizedResponse("Authentication failed"),
    };
  }
}

/**
 * Middleware to verify regular user authentication (non-admin)
 */
export async function verifyUserAuth(request: NextRequest): Promise<
  | {
      success: true;
      data: AdminAuthResult;
    }
  | {
      success: false;
      error: any;
    }
> {
  try {
    await dbConnect();

    // Get token from request
    const token = getTokenFromRequest(request);
    if (!token) {
      return {
        success: false,
        error: unauthorizedResponse("Authentication token required"),
      };
    }

    // Verify JWT token
    const decodedToken = verifyToken(token);
    if (!decodedToken) {
      return {
        success: false,
        error: unauthorizedResponse("Invalid or expired token"),
      };
    }

    // Verify user exists and is not blacklisted
    const user = await User.findById(decodedToken.userId)
      .select("name phoneNumber isAdmin isBlacklisted isVerified")
      .lean();

    if (!user) {
      return {
        success: false,
        error: unauthorizedResponse("User not found"),
      };
    }

    if (user.isBlacklisted) {
      return {
        success: false,
        error: forbiddenResponse("User is blacklisted"),
      };
    }

    if (!user.isVerified) {
      return {
        success: false,
        error: forbiddenResponse("User account not verified"),
      };
    }

    // Verify phone number matches
    if (user.phoneNumber !== decodedToken.phoneNumber) {
      return {
        success: false,
        error: unauthorizedResponse("Token mismatch"),
      };
    }

    return {
      success: true,
      data: {
        user,
        userId: decodedToken.userId,
        phoneNumber: decodedToken.phoneNumber,
        isAdmin: decodedToken.isAdmin,
      },
    };
  } catch (error) {
    console.error("User auth verification error:", error);
    return {
      success: false,
      error: unauthorizedResponse("Authentication failed"),
    };
  }
}

/**
 * Middleware to verify restaurant owner authentication
 */
export async function verifyRestaurantOwnerAuth(
  request: NextRequest,
  restaurantId?: string
): Promise<
  | {
      success: true;
      data: AdminAuthResult & { restaurant?: any };
    }
  | {
      success: false;
      error: any;
    }
> {
  try {
    await dbConnect();

    // First verify user authentication
    const authResult = await verifyUserAuth(request);
    if (!authResult.success) {
      return authResult;
    }

    // If restaurantId is provided, verify ownership
    if (restaurantId) {
      const { Restaurant } = await import("@/models/restaurant.model");
      const restaurant = await Restaurant.findOne({
        _id: restaurantId,
        owner: authResult.data.userId,
        isBlacklisted: { $ne: true },
      }).lean();

      if (!restaurant) {
        return {
          success: false,
          error: forbiddenResponse("Restaurant not found or access denied"),
        };
      }

      return {
        success: true,
        data: {
          ...authResult.data,
          restaurant,
        },
      };
    }

    return authResult;
  } catch (error) {
    console.error("Restaurant owner auth verification error:", error);
    return {
      success: false,
      error: unauthorizedResponse("Authentication failed"),
    };
  }
}
