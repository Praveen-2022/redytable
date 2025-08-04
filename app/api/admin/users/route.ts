import { NextRequest } from "next/server";
import dbConnect from "@/lib/mongoose";
import { User } from "@/models/user.model";
import {
  successResponse,
  errorResponse,
  validationErrorResponse,
  notFoundResponse,
} from "@/lib/api-response";
import {
  adminUserSchema,
  userFilterSchema,
  AdminUserInput,
  UserFilterInput,
} from "@/schemas";
import { verifyAdminAuth } from "@/lib/admin-auth";

/**
 * GET /api/admin/users
 * Get users with filtering and pagination (admin only)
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
    const limit = parseInt(searchParams.get("limit") || "50");
    const page = parseInt(searchParams.get("page") || "1");
    const name = searchParams.get("name");
    const phoneNumber = searchParams.get("phoneNumber");
    const isBlacklisted = searchParams.get("isBlacklisted");
    const isAdmin = searchParams.get("isAdmin");
    const hasOrders = searchParams.get("hasOrders");

    // Build query
    let query: any = {};

    if (name) {
      query.name = { $regex: name, $options: "i" };
    }

    if (phoneNumber) {
      query.phoneNumber = phoneNumber;
    }

    if (isBlacklisted !== null && isBlacklisted !== undefined) {
      query.isBlacklisted = isBlacklisted === "true";
    }

    if (isAdmin !== null && isAdmin !== undefined) {
      query.isAdmin = isAdmin === "true";
    }

    if (hasOrders === "true") {
      query.orders = { $exists: true, $ne: [] };
    } else if (hasOrders === "false") {
      query.$or = [{ orders: { $exists: false } }, { orders: [] }];
    }

    const skip = (page - 1) * limit;

    const users = await User.find(query)
      .select("name phoneNumber isAdmin isBlacklisted cartCount createdAt")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean();

    const totalUsers = await User.countDocuments(query);

    const result = {
      data: users,
      pagination: {
        page,
        limit,
        total: totalUsers,
        pages: Math.ceil(totalUsers / limit),
      },
    };

    return successResponse(result, "Users retrieved successfully");
  } catch (error) {
    console.error("GET /api/admin/users error:", error);
    return errorResponse("Failed to fetch users", 500);
  }
}

/**
 * POST /api/admin/users
 * Promote or demote user admin status (admin only)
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
    const userId = searchParams.get("userId");

    if (!userId) {
      return validationErrorResponse("userId is required");
    }

    // Validate input data
    const validationResult = adminUserSchema.safeParse(body);
    if (!validationResult.success) {
      return validationErrorResponse(
        "Invalid admin data",
        validationResult.error.issues
      );
    }

    const { isAdmin }: AdminUserInput = validationResult.data;

    // Prevent admin from demoting themselves
    if (authResult.data.userId === userId && !isAdmin) {
      return errorResponse("Cannot demote yourself from admin", 400);
    }

    const user = await User.findByIdAndUpdate(
      userId,
      {
        isAdmin,
        $currentDate: { updatedAt: true },
      },
      {
        new: true,
        runValidators: true,
      }
    )
      .select("name phoneNumber isAdmin isBlacklisted updatedAt")
      .lean();

    if (!user) {
      return notFoundResponse("User not found");
    }

    const actionText = isAdmin ? "promoted to admin" : "demoted from admin";
    return successResponse(user, `User ${actionText} successfully`);
  } catch (error) {
    console.error("POST /api/admin/users error:", error);
    return errorResponse("Failed to update user admin status", 500);
  }
}
