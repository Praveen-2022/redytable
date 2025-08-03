import { z } from "zod";

// Cart item schema
export const cartItemSchema = z.object({
  foodItem: z
    .string()
    .min(1, "Food item name is required")
    .max(200, "Food item name must be less than 200 characters")
    .trim(),

  price: z
    .number()
    .positive("Price must be positive")
    .max(10000, "Price cannot exceed ₹10,000"),

  quantity: z
    .number()
    .int()
    .positive("Quantity must be positive")
    .max(50, "Quantity cannot exceed 50")
    .default(1),

  vegNonVeg: z.enum(["veg", "non-veg"]).default("veg"),

  imageSrc: z
    .array(z.string().url("Invalid image URL"))
    .min(1, "At least one image is required")
    .max(10, "Cannot have more than 10 images"),
});

// Base cart schema
export const cartSchema = z.object({
  items: z.array(cartItemSchema).default([]),

  user: z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid user ID format"),

  totalAmount: z.number().min(0, "Total amount cannot be negative").default(0),
});

// Schema for creating a new cart
export const createCartSchema = cartSchema.omit({
  totalAmount: true,
});

// Schema for updating cart items
export const updateCartSchema = z.object({
  items: z.array(cartItemSchema),
});

// Schema for adding item to cart
export const addToCartSchema = cartItemSchema.extend({
  userId: z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid user ID format"),
});

// Schema for removing item from cart
export const removeFromCartSchema = z.object({
  userId: z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid user ID format"),
  itemIndex: z.number().int().min(0, "Item index must be non-negative"),
});

// Schema for updating item quantity
export const updateCartItemQuantitySchema = z.object({
  userId: z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid user ID format"),
  itemIndex: z.number().int().min(0, "Item index must be non-negative"),
  quantity: z
    .number()
    .int()
    .positive("Quantity must be positive")
    .max(50, "Quantity cannot exceed 50"),
});

// Schema for clearing cart
export const clearCartSchema = z.object({
  userId: z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid user ID format"),
});

// Type exports
export type CartInput = z.infer<typeof cartSchema>;
export type CartItemInput = z.infer<typeof cartItemSchema>;
export type CreateCartInput = z.infer<typeof createCartSchema>;
export type UpdateCartInput = z.infer<typeof updateCartSchema>;
export type AddToCartInput = z.infer<typeof addToCartSchema>;
export type RemoveFromCartInput = z.infer<typeof removeFromCartSchema>;
export type UpdateCartItemQuantityInput = z.infer<
  typeof updateCartItemQuantitySchema
>;
export type ClearCartInput = z.infer<typeof clearCartSchema>;
