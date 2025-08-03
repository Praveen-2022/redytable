import mongoose, { Schema, Document } from "mongoose";

interface DeliveryBoy {
  name: string;
  mobileNumber: string;
  photoSrc: string;
}

interface PaymentInfo {
  method: "cod" | "online" | "card";
  status: "pending" | "paid" | "failed";
  transactionId?: string;
}

export interface IOrder extends Document {
  customerID: mongoose.Types.ObjectId;
  restaurantID: mongoose.Types.ObjectId;
  restaurantName: string;
  deliveryBoy: DeliveryBoy;
  status:
    | "pending"
    | "confirmed"
    | "preparing"
    | "out_for_delivery"
    | "delivered"
    | "cancelled";
  orderDate: Date;
  deliveryDate?: Date;
  totalAmount: number;
  payment: PaymentInfo;
}

const deliveryBoySchema = new Schema<DeliveryBoy>({
  name: {
    type: String,
    required: true,
    trim: true,
  },
  mobileNumber: {
    type: String,
    required: true,
    trim: true,
  },
  photoSrc: {
    type: String,
    required: true,
  },
});

const paymentInfoSchema = new Schema<PaymentInfo>({
  method: {
    type: String,
    enum: ["cod", "online", "card"],
    default: "cod",
  },
  status: {
    type: String,
    enum: ["pending", "paid", "failed"],
    default: "pending",
  },
  transactionId: {
    type: String,
    sparse: true,
  },
});

const orderSchema = new Schema<IOrder>(
  {
    customerID: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    restaurantID: {
      type: Schema.Types.ObjectId,
      ref: "Restaurant",
      required: true,
      index: true,
    },
    restaurantName: {
      type: String,
      required: true,
      trim: true,
    },
    deliveryBoy: {
      type: deliveryBoySchema,
      required: true,
    },
    status: {
      type: String,
      enum: [
        "pending",
        "confirmed",
        "preparing",
        "out_for_delivery",
        "delivered",
        "cancelled",
      ],
      default: "pending",
      index: true,
    },
    orderDate: {
      type: Date,
      default: Date.now,
      index: true,
    },
    deliveryDate: {
      type: Date,
    },
    totalAmount: {
      type: Number,
      required: true,
      min: 0,
    },
    payment: {
      type: paymentInfoSchema,
      default: () => ({}),
    },
  },
  {
    timestamps: true,
  }
);

// Compound index for better query performance
orderSchema.index({ customerID: 1, orderDate: -1 });
orderSchema.index({ restaurantID: 1, status: 1 });

export const Order = mongoose.model<IOrder>("Order", orderSchema);
