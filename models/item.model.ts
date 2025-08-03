import mongoose, { Schema, Document } from "mongoose";

export interface IItem extends Document {
  foodItem: string;
  time: string;
  price: number;
  vegNonVeg: "veg" | "non-veg";
  imageSrc: string[];
  isAvailable: boolean;
}

const itemSchema = new Schema<IItem>(
  {
    foodItem: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    time: {
      type: String,
      required: true,
      trim: true,
    },
    price: {
      type: Number,
      required: true,
      min: 0,
      index: true,
    },
    vegNonVeg: {
      type: String,
      required: true,
      enum: ["veg", "non-veg"],
      default: "veg",
      index: true,
    },
    imageSrc: [
      {
        type: String,
        required: true,
      },
    ],
    isAvailable: {
      type: Boolean,
      default: true,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

// Compound indexes for better query performance
itemSchema.index({ isAvailable: 1, vegNonVeg: 1 });
itemSchema.index({ price: 1, isAvailable: 1 });
itemSchema.index({ foodItem: 1, isAvailable: 1 });

export const Item = mongoose.model<IItem>("Item", itemSchema);
