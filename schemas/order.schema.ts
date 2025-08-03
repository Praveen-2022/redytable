import { z } from "zod";

// Delivery boy schema
export const deliveryBoySchema = z.object({
  name: z
    .string()
    .min(1, "Delivery boy name is required")
    .max(100, "Name must be less than 100 characters")
    .trim(),

  mobileNumber: z
    .string()
    .regex(/^[0-9]{10}$/, "Mobile number must be exactly 10 digits")
    .trim(),

  photoSrc: z.string().url("Invalid photo URL"),
});

// Payment info schema
export const paymentInfoSchema = z.object({
  method: z.enum(["cod", "online", "card"]).default("cod"),

  status: z.enum(["pending", "paid", "failed"]).default("pending"),

  transactionId: z.string().optional(),
});

// Base order schema
export const orderSchema = z.object({
  customerID: z
    .string()
    .regex(/^[0-9a-fA-F]{24}$/, "Invalid customer ID format"),

  restaurantID: z
    .string()
    .regex(/^[0-9a-fA-F]{24}$/, "Invalid restaurant ID format"),

  restaurantName: z
    .string()
    .min(1, "Restaurant name is required")
    .max(200, "Restaurant name must be less than 200 characters")
    .trim(),

  deliveryBoy: deliveryBoySchema,

  status: z
    .enum([
      "pending",
      "confirmed",
      "preparing",
      "out_for_delivery",
      "delivered",
      "cancelled",
    ])
    .default("pending"),

  orderDate: z.date().default(() => new Date()),

  deliveryDate: z.date().optional(),

  totalAmount: z
    .number()
    .positive("Total amount must be positive")
    .max(50000, "Total amount cannot exceed ₹50,000"),

  payment: paymentInfoSchema.default({ method: "cod", status: "pending" }),
});

// Schema for creating a new order
export const createOrderSchema = orderSchema.omit({
  orderDate: true,
  deliveryDate: true,
  payment: true,
});

// Schema for updating order status
export const updateOrderStatusSchema = z.object({
  status: z.enum([
    "pending",
    "confirmed",
    "preparing",
    "out_for_delivery",
    "delivered",
    "cancelled",
  ]),
  deliveryDate: z.date().optional(),
});

// Schema for updating payment status
export const updatePaymentStatusSchema = z.object({
  status: z.enum(["pending", "paid", "failed"]),
  transactionId: z.string().optional(),
});

// Schema for order search/filter
export const orderFilterSchema = z.object({
  customerID: z
    .string()
    .regex(/^[0-9a-fA-F]{24}$/)
    .optional(),
  restaurantID: z
    .string()
    .regex(/^[0-9a-fA-F]{24}$/)
    .optional(),
  status: z
    .enum([
      "pending",
      "confirmed",
      "preparing",
      "out_for_delivery",
      "delivered",
      "cancelled",
    ])
    .optional(),
  startDate: z.date().optional(),
  endDate: z.date().optional(),
  minAmount: z.number().positive().optional(),
  maxAmount: z.number().positive().optional(),
});

// Schema for assigning delivery boy
export const assignDeliveryBoySchema = z.object({
  deliveryBoy: deliveryBoySchema,
});

// Type exports
export type OrderInput = z.infer<typeof orderSchema>;
export type DeliveryBoyInput = z.infer<typeof deliveryBoySchema>;
export type PaymentInfoInput = z.infer<typeof paymentInfoSchema>;
export type CreateOrderInput = z.infer<typeof createOrderSchema>;
export type UpdateOrderStatusInput = z.infer<typeof updateOrderStatusSchema>;
export type UpdatePaymentStatusInput = z.infer<
  typeof updatePaymentStatusSchema
>;
export type OrderFilterInput = z.infer<typeof orderFilterSchema>;
export type AssignDeliveryBoyInput = z.infer<typeof assignDeliveryBoySchema>;
