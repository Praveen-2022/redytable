import { NextRequest } from "next/server";
import dbConnect from "@/lib/mongoose";
import { Restaurant } from "@/models/restaurant.model";
import { Item } from "@/models/item.model";
import {
  successResponse,
  errorResponse,
  validationErrorResponse,
  notFoundResponse,
} from "@/lib/api-response";
import {
  createItemSchema,
  updateItemSchema,
  toggleAvailabilitySchema,
  CreateItemInput,
  UpdateItemInput,
  ToggleAvailabilityInput,
} from "@/schemas/item.schema";
import { verifyRestaurantOwnerAuth } from "@/lib/admin-auth";
import { z } from "zod";

// Schema for bulk item creation
const bulkCreateItemSchema = z.object({
  restaurantId: z
    .string()
    .regex(/^[0-9a-fA-F]{24}$/, "Invalid restaurant ID format"),
  items: z
    .array(createItemSchema)
    .min(1, "At least one item is required")
    .max(50, "Cannot create more than 50 items at once"),
});

/**
 * GET /api/restaurant/item
 * Fetch all items for a specific restaurant
 */
export async function GET(request: NextRequest) {
  try {
    await dbConnect();

    const { searchParams } = new URL(request.url);
    const restaurantId = searchParams.get("restaurantId");
    const includeBlacklisted =
      searchParams.get("includeBlacklisted") === "true";

    if (!restaurantId) {
      return validationErrorResponse("restaurantId is required");
    }

    // First verify the restaurant exists and is not blacklisted
    let query: any = { _id: restaurantId };
    if (!includeBlacklisted) {
      query.isBlacklisted = { $ne: true };
    }

    const restaurant = await Restaurant.findOne(query);
    if (!restaurant) {
      return notFoundResponse("Restaurant not found or is blacklisted");
    }

    // Fetch all items for this restaurant
    const items = await Item.find({ _id: { $in: restaurant.items } })
      .sort({ createdAt: -1 })
      .lean();

    return successResponse(items, "Restaurant items retrieved successfully");
  } catch (error) {
    console.error("GET /api/restaurant/item error:", error);
    return errorResponse("Failed to fetch restaurant items", 500);
  }
}

/**
 * POST /api/restaurant/item
 * Create new items for a restaurant (bulk creation)
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Validate bulk creation input
    const validationResult = bulkCreateItemSchema.safeParse(body);
    if (!validationResult.success) {
      return validationErrorResponse(
        "Invalid item data",
        validationResult.error.issues
      );
    }

    const { restaurantId, items } = validationResult.data;

    // Verify restaurant ownership
    const authResult = await verifyRestaurantOwnerAuth(request, restaurantId);
    if (!authResult.success) {
      return authResult.error;
    }

    await dbConnect();

    // Verify restaurant exists and is not blacklisted
    const restaurant = await Restaurant.findOne({
      _id: restaurantId,
      owner: authResult.data.userId,
      isBlacklisted: { $ne: true },
    });
    if (!restaurant) {
      return notFoundResponse("Restaurant not found or is blacklisted");
    }

    // Create items in a transaction
    const createdItems = [];
    const itemIds = [];

    for (const itemData of items) {
      const item = new Item(itemData);
      await item.save();
      createdItems.push(item);
      itemIds.push(item._id);
    }

    // Update restaurant with new item IDs
    await Restaurant.findByIdAndUpdate(restaurantId, {
      $push: { items: { $each: itemIds } },
      $currentDate: { updatedAt: true },
    });

    return successResponse(
      createdItems,
      `${createdItems.length} items created successfully`,
      201
    );
  } catch (error) {
    console.error("POST /api/restaurant/item error:", error);

    // Handle duplicate key errors
    if (error instanceof Error && error.message.includes("duplicate key")) {
      return errorResponse("Item with this information already exists", 409);
    }

    return errorResponse("Failed to create items", 500);
  }
}

/**
 * PUT /api/restaurant/item
 * Update a specific item or toggle its availability
 */
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { searchParams } = new URL(request.url);
    const itemId = searchParams.get("itemId");
    const action = searchParams.get("action"); // 'update' or 'toggle-availability'

    if (!itemId) {
      return validationErrorResponse("itemId is required");
    }

    if (!action || !["update", "toggle-availability"].includes(action)) {
      return validationErrorResponse(
        'action must be either "update" or "toggle-availability"'
      );
    }

    // Verify item exists and belongs to a restaurant owned by the authenticated user
    await dbConnect();

    const item = await Item.findById(itemId);
    if (!item) {
      return notFoundResponse("Item not found");
    }

    // Check if item belongs to any restaurant owned by the authenticated user
    const restaurant = await Restaurant.findOne({
      items: itemId,
      isBlacklisted: { $ne: true },
    });

    if (!restaurant) {
      return errorResponse(
        "Item does not belong to any active restaurant",
        400
      );
    }

    // Verify restaurant ownership
    const authResult = await verifyRestaurantOwnerAuth(
      request,
      restaurant._id?.toString() || ""
    );
    if (!authResult.success) {
      return authResult.error;
    }

    let updatedItem;

    if (action === "toggle-availability") {
      // Toggle availability only
      const validationResult = toggleAvailabilitySchema.safeParse(body);
      if (!validationResult.success) {
        return validationErrorResponse(
          "Invalid availability data",
          validationResult.error.issues
        );
      }

      const { isAvailable } = validationResult.data;
      updatedItem = await Item.findByIdAndUpdate(
        itemId,
        {
          isAvailable,
          $currentDate: { updatedAt: true },
        },
        { new: true, runValidators: true }
      ).lean();
    } else {
      // Full item update
      const validationResult = updateItemSchema.safeParse(body);
      if (!validationResult.success) {
        return validationErrorResponse(
          "Invalid item data",
          validationResult.error.issues
        );
      }

      const updateData: UpdateItemInput = validationResult.data;
      updatedItem = await Item.findByIdAndUpdate(
        itemId,
        {
          $set: updateData,
          $currentDate: { updatedAt: true },
        },
        { new: true, runValidators: true }
      ).lean();
    }

    if (!updatedItem) {
      return notFoundResponse("Item not found");
    }

    return successResponse(updatedItem, "Item updated successfully");
  } catch (error) {
    console.error("PUT /api/restaurant/item error:", error);

    // Handle duplicate key errors
    if (error instanceof Error && error.message.includes("duplicate key")) {
      return errorResponse("Item with this information already exists", 409);
    }

    return errorResponse("Failed to update item", 500);
  }
}
