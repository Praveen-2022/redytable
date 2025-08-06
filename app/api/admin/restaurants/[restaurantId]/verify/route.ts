import { NextRequest } from "next/server";
import dbConnect from "@/lib/mongoose";
import { Restaurant } from "@/models/restaurant.model";
import { User } from "@/models/user.model";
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
    const { isVerified, rejectionReason } = body;

    if (!["pending", "verified", "rejected"].includes(isVerified)) {
      return errorResponse(
        "isVerified must be 'pending', 'verified', or 'rejected'",
        400
      );
    }

    if (isVerified === "rejected" && !rejectionReason) {
      return errorResponse(
        "rejectionReason is required when rejecting a restaurant",
        400
      );
    }

    const restaurant = await Restaurant.findById(restaurantId).populate(
      "owner",
      "name phoneNumber"
    );
    if (!restaurant) {
      return notFoundResponse("Restaurant not found");
    }

    // Store previous status for logging
    const previousStatus = restaurant.isVerified;

    // Update verification status
    restaurant.isVerified = isVerified;
    if (isVerified === "rejected") {
      restaurant.rejectionReason = rejectionReason;

      // Log the rejection for admin tracking
      console.log(`🚫 Restaurant "${restaurant.name}" rejected by admin`);
      console.log(`📝 Rejection reason: ${rejectionReason}`);
      console.log(
        `👤 Restaurant owner: ${(restaurant.owner as any).name} (${
          (restaurant.owner as any).phoneNumber
        })`
      );

      // TODO: Send notification to restaurant owner via WhatsApp/SMS
      // This could be implemented using the existing WhatsApp service
      // await notifyRestaurantOwner((restaurant.owner as any).phoneNumber, restaurant.name, rejectionReason);
    } else if (isVerified === "verified") {
      restaurant.rejectionReason = undefined;

      // Log the verification for admin tracking
      console.log(`✅ Restaurant "${restaurant.name}" verified by admin`);
      console.log(
        `👤 Restaurant owner: ${(restaurant.owner as any).name} (${
          (restaurant.owner as any).phoneNumber
        })`
      );

      // TODO: Send notification to restaurant owner about successful verification
      // await notifyRestaurantOwner((restaurant.owner as any).phoneNumber, restaurant.name, "verified");
    } else {
      restaurant.rejectionReason = undefined;
    }

    await restaurant.save();

    // Return appropriate response based on action
    let message = `Restaurant ${isVerified} successfully`;
    if (isVerified === "rejected") {
      message = `Restaurant "${restaurant.name}" has been rejected. Owner will be notified.`;
    } else if (isVerified === "verified") {
      message = `Restaurant "${restaurant.name}" has been verified successfully. Owner will be notified.`;
    }

    return successResponse(
      {
        restaurantId: restaurant._id,
        restaurantName: restaurant.name,
        isVerified: restaurant.isVerified,
        rejectionReason: restaurant.rejectionReason,
        previousStatus,
        ownerName: (restaurant.owner as any).name,
        ownerPhone: (restaurant.owner as any).phoneNumber,
      },
      message
    );
  } catch (error) {
    console.error("Error updating restaurant verification status:", error);
    return errorResponse(
      "Failed to update restaurant verification status",
      500
    );
  }
}
