import { NextRequest } from "next/server";
import dbConnect from "@/lib/mongoose";
import { User } from "@/models/user.model";
import {
  successResponse,
  errorResponse,
  notFoundResponse,
} from "@/lib/api-response";

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ userId: string }> }
) {
  try {
    await dbConnect();

    const { userId } = await params;
    const body = await request.json();
    const { isBlacklisted } = body;

    if (typeof isBlacklisted !== "boolean") {
      return errorResponse("isBlacklisted must be a boolean", 400);
    }

    const user = await User.findById(userId);
    if (!user) {
      return notFoundResponse("User not found");
    }

    // Update blacklist status
    user.isBlacklisted = isBlacklisted;
    await user.save();

    return successResponse(
      {
        userId: user._id,
        isBlacklisted: user.isBlacklisted,
      },
      `User ${isBlacklisted ? "blacklisted" : "unblacklisted"} successfully`
    );
  } catch (error) {
    console.error("Error updating user blacklist status:", error);
    return errorResponse("Failed to update user blacklist status", 500);
  }
}
