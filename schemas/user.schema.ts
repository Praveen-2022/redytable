import { z } from "zod";

// Base user schema
export const userSchema = z.object({
  name: z
    .string()
    .min(1, "Name is required")
    .max(100, "Name must be less than 100 characters"),
  phoneNumber: z
    .string()
    .regex(/^[0-9]{10}$/, "Phone number must be exactly 10 digits"),
  cartCount: z.number().min(0).default(0),
  orders: z.array(z.string()).default([]),
  otp: z.string().optional(),
  otpExpiry: z.date().optional(),
  isBlacklisted: z.boolean().default(false),
  isAdmin: z.boolean().default(false),
  isVerified: z.boolean().default(false),
});

// Schema for creating a user (signup step 1)
export const createUserSchema = z.object({
  name: z
    .string()
    .min(1, "Name is required")
    .max(100, "Name must be less than 100 characters"),
  phoneNumber: z
    .string()
    .regex(/^[0-9]{10}$/, "Phone number must be exactly 10 digits"),
});

// Schema for updating a user
export const updateUserSchema = userSchema.partial().omit({
  phoneNumber: true,
  otp: true,
  otpExpiry: true,
  isBlacklisted: true,
  isAdmin: true,
  isVerified: true,
});

// Schema for OTP verification (signup step 2)
export const otpVerificationSchema = z.object({
  phoneNumber: z
    .string()
    .regex(/^[0-9]{10}$/, "Phone number must be exactly 10 digits"),
  otp: z.string().length(6, "OTP must be exactly 6 digits"),
});

// Schema for sending OTP (login)
export const sendOtpSchema = z.object({
  phoneNumber: z
    .string()
    .regex(/^[0-9]{10}$/, "Phone number must be exactly 10 digits"),
});

// Schema for login
export const loginSchema = z.object({
  phoneNumber: z
    .string()
    .regex(/^[0-9]{10}$/, "Phone number must be exactly 10 digits"),
  otp: z.string().length(6, "OTP must be exactly 6 digits"),
});

// Schema for blacklisting a user
export const blacklistUserSchema = z.object({
  isBlacklisted: z.boolean(),
});

// Schema for admin user operations
export const adminUserSchema = z.object({
  isAdmin: z.boolean(),
});

// Schema for filtering users
export const userFilterSchema = z.object({
  name: z.string().optional(),
  phoneNumber: z
    .string()
    .regex(/^[0-9]{10}$/)
    .optional(),
  isBlacklisted: z.boolean().optional(),
  isAdmin: z.boolean().optional(),
  isVerified: z.boolean().optional(),
  hasOrders: z.boolean().optional(),
});

// Type exports
export type UserInput = z.infer<typeof userSchema>;
export type CreateUserInput = z.infer<typeof createUserSchema>;
export type UpdateUserInput = z.infer<typeof updateUserSchema>;
export type OtpVerificationInput = z.infer<typeof otpVerificationSchema>;
export type SendOtpInput = z.infer<typeof sendOtpSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type BlacklistUserInput = z.infer<typeof blacklistUserSchema>;
export type AdminUserInput = z.infer<typeof adminUserSchema>;
export type UserFilterInput = z.infer<typeof userFilterSchema>;
