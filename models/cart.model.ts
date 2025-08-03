import mongoose, { Schema, Document } from "mongoose";

interface CartItem {
  foodItem: string;
  price: number;
  quantity: number;
  vegNonVeg: "veg" | "non-veg";
  imageSrc: string[];
}

export interface ICart extends Document {
  items: CartItem[];
  user: mongoose.Types.ObjectId;
  totalAmount: number;
}

const cartItemSchema = new Schema<CartItem>({
  foodItem: {
    type: String,
    required: true,
    trim: true,
  },
  price: {
    type: Number,
    required: true,
    min: 0,
  },
  quantity: {
    type: Number,
    required: true,
    min: 1,
    default: 1,
  },
  vegNonVeg: {
    type: String,
    required: true,
    enum: ["veg", "non-veg"],
  },
  imageSrc: [
    {
      type: String,
      required: true,
    },
  ],
});

const cartSchema = new Schema<ICart>(
  {
    items: [cartItemSchema],
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    totalAmount: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  {
    timestamps: true,
  }
);

// Virtual for calculating total amount
cartSchema.virtual("calculatedTotal").get(function () {
  return this.items.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );
});

// Pre-save middleware to update totalAmount
cartSchema.pre("save", function (next) {
  this.totalAmount = this.items.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );
  next();
});

// Index for better query performance
cartSchema.index({ user: 1, updatedAt: -1 });

export const Cart = mongoose.model<ICart>("Cart", cartSchema);
