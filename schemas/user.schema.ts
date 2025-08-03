import { z } from "zod";

// Base user schema
export const userSchema = z.object({
  name: z
    .string()
    .min(1, "Name is required")
    .max(100, "Name must be less than 100 characters")
    .trim(),

  phoneNumber: z
    .string()
    .regex(/^[0-9]{10}$/, "Phone number must be exactly 10 digits")
    .trim(),

  cartCount: z
    .number()
    .int()
    .min(0, "Cart count cannot be negative")
    .default(0),

  orders: z
    .array(z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid order ID format"))
    .default([]),

  otp: z.string().length(6, "OTP must be exactly 6 characters").optional(),

  otpExpiry: z.date().optional(),
});

// Schema for creating a new user
export const createUserSchema = userSchema.omit({
  cartCount: true,
  orders: true,
  otp: true,
  otpExpiry: true,
});

// Schema for updating a user
export const updateUserSchema = userSchema.partial().omit({
  phoneNumber: true, // Phone number should not be changed once set
});

// Schema for OTP verification
export const otpVerificationSchema = z.object({
  phoneNumber: z
    .string()
    .regex(/^[0-9]{10}$/, "Phone number must be exactly 10 digits"),
  otp: z.string().length(6, "OTP must be exactly 6 characters"),
});

// Schema for sending OTP
export const sendOtpSchema = z.object({
  phoneNumber: z
    .string()
    .regex(/^[0-9]{10}$/, "Phone number must be exactly 10 digits"),
});

// Type exports
export type UserInput = z.infer<typeof userSchema>;
export type CreateUserInput = z.infer<typeof createUserSchema>;
export type UpdateUserInput = z.infer<typeof updateUserSchema>;
export type OtpVerificationInput = z.infer<typeof otpVerificationSchema>;
export type SendOtpInput = z.infer<typeof sendOtpSchema>;
