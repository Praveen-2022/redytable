import { z } from "zod";

// Bank details schema
export const bankDetailsSchema = z.object({
  accountName: z
    .string()
    .min(1, "Account name is required")
    .max(100, "Account name must be less than 100 characters")
    .trim(),

  accountNumber: z
    .string()
    .min(8, "Account number must be at least 8 characters")
    .max(20, "Account number must be less than 20 characters")
    .regex(/^[0-9]+$/, "Account number must contain only digits")
    .trim(),

  ifscCode: z
    .string()
    .length(11, "IFSC code must be exactly 11 characters")
    .regex(/^[A-Z]{4}0[A-Z0-9]{6}$/, "Invalid IFSC code format")
    .trim(),
});

// Base restaurant schema
export const restaurantSchema = z.object({
  name: z
    .string()
    .min(1, "Restaurant name is required")
    .max(200, "Restaurant name must be less than 200 characters")
    .trim(),

  owner: z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid owner ID format"),

  restaurantAddress: z
    .string()
    .min(10, "Restaurant address must be at least 10 characters")
    .max(500, "Restaurant address must be less than 500 characters")
    .trim(),

  whatsappNumber: z
    .string()
    .regex(/^[0-9]{10}$/, "WhatsApp number must be exactly 10 digits")
    .trim(),

  phoneNumber: z
    .string()
    .regex(/^[0-9]{10}$/, "Phone number must be exactly 10 digits")
    .trim(),

  ownerAddress: z
    .string()
    .min(10, "Owner address must be at least 10 characters")
    .max(500, "Owner address must be less than 500 characters")
    .trim(),

  timing: z
    .string()
    .min(1, "Timing is required")
    .max(100, "Timing must be less than 100 characters")
    .trim(),

  fssaiPhotoSrc: z.string().url("Invalid FSSAI photo URL"),

  panCardPhotoSrc: z.string().url("Invalid PAN card photo URL"),

  bankDetails: bankDetailsSchema,

  items: z
    .array(z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid item ID format"))
    .default([]),

  orders: z
    .array(z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid order ID format"))
    .default([]),

  isBlacklisted: z.boolean().default(false),

  isVerified: z.enum(["verified", "rejected", "pending"]).default("pending"),

  rejectionReason: z.string().optional(),
});

// Schema for creating a new restaurant
export const createRestaurantSchema = restaurantSchema.omit({
  owner: true, // Owner will be set from authenticated user
  items: true,
  orders: true,
  isBlacklisted: true,
  isVerified: true, // Will be set to "pending" by default
});

// Schema for updating a restaurant
export const updateRestaurantSchema = restaurantSchema.partial().omit({
  owner: true, // Owner should not be changed once set
  isBlacklisted: true, // Blacklist status should be managed separately
});

// Schema for restaurant search/filter
export const restaurantFilterSchema = z.object({
  name: z.string().trim().optional(),
  owner: z
    .string()
    .regex(/^[0-9a-fA-F]{24}$/)
    .optional(),
  phoneNumber: z
    .string()
    .regex(/^[0-9]{10}$/)
    .optional(),
  hasItems: z.boolean().optional(),
  isBlacklisted: z.boolean().optional(),
});

// Schema for adding items to restaurant
export const addItemsToRestaurantSchema = z.object({
  itemIds: z
    .array(z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid item ID format"))
    .min(1, "At least one item must be provided"),
});

// Schema for removing items from restaurant
export const removeItemsFromRestaurantSchema = z.object({
  itemIds: z
    .array(z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid item ID format"))
    .min(1, "At least one item must be provided"),
});

// Schema for updating bank details
export const updateBankDetailsSchema = bankDetailsSchema;

// Schema for blacklist management
export const blacklistRestaurantSchema = z.object({
  isBlacklisted: z.boolean(),
});

// Type exports
export type RestaurantInput = z.infer<typeof restaurantSchema>;
export type BankDetailsInput = z.infer<typeof bankDetailsSchema>;
export type CreateRestaurantInput = z.infer<typeof createRestaurantSchema>;
export type UpdateRestaurantInput = z.infer<typeof updateRestaurantSchema>;
export type RestaurantFilterInput = z.infer<typeof restaurantFilterSchema>;
export type AddItemsToRestaurantInput = z.infer<
  typeof addItemsToRestaurantSchema
>;
export type RemoveItemsFromRestaurantInput = z.infer<
  typeof removeItemsFromRestaurantSchema
>;
export type UpdateBankDetailsInput = z.infer<typeof updateBankDetailsSchema>;
export type BlacklistRestaurantInput = z.infer<
  typeof blacklistRestaurantSchema
>;
