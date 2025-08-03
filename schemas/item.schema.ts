import { z } from "zod";

// Base item schema
export const itemSchema = z.object({
  foodItem: z
    .string()
    .min(1, "Food item name is required")
    .max(200, "Food item name must be less than 200 characters")
    .trim(),

  time: z
    .string()
    .min(1, "Time is required")
    .max(50, "Time must be less than 50 characters")
    .trim(),

  price: z
    .number()
    .positive("Price must be positive")
    .max(10000, "Price cannot exceed ₹10,000"),

  vegNonVeg: z.enum(["veg", "non-veg"]).default("veg"),

  imageSrc: z
    .array(z.string().url("Invalid image URL"))
    .min(1, "At least one image is required")
    .max(10, "Cannot have more than 10 images"),

  isAvailable: z.boolean().default(true),
});

// Schema for creating a new item
export const createItemSchema = itemSchema.omit({
  isAvailable: true,
});

// Schema for updating an item
export const updateItemSchema = itemSchema.partial();

// Schema for item search/filter
export const itemFilterSchema = z.object({
  vegNonVeg: z.enum(["veg", "non-veg"]).optional(),
  isAvailable: z.boolean().optional(),
  minPrice: z.number().positive().optional(),
  maxPrice: z.number().positive().optional(),
  search: z.string().trim().optional(),
});

// Schema for item availability toggle
export const toggleAvailabilitySchema = z.object({
  isAvailable: z.boolean(),
});

// Type exports
export type ItemInput = z.infer<typeof itemSchema>;
export type CreateItemInput = z.infer<typeof createItemSchema>;
export type UpdateItemInput = z.infer<typeof updateItemSchema>;
export type ItemFilterInput = z.infer<typeof itemFilterSchema>;
export type ToggleAvailabilityInput = z.infer<typeof toggleAvailabilitySchema>;
