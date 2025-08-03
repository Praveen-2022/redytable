import mongoose, { Schema, Document } from "mongoose";

interface BankDetails {
  accountName: string;
  accountNumber: string;
  ifscCode: string;
}

export interface IRestaurant extends Document {
  name: string;
  owner: mongoose.Types.ObjectId;
  restaurantAddress: string;
  whatsappNumber: string;
  phoneNumber: string;
  ownerAddress: string;
  timing: string;
  fssaiPhotoSrc: string;
  panCardPhotoSrc: string;
  bankDetails: BankDetails;
  items: mongoose.Types.ObjectId[];
  orders: mongoose.Types.ObjectId[];
}

const bankDetailsSchema = new Schema<BankDetails>({
  accountName: {
    type: String,
    required: true,
    trim: true,
  },
  accountNumber: {
    type: String,
    required: true,
    trim: true,
  },
  ifscCode: {
    type: String,
    required: true,
    trim: true,
  },
});

const restaurantSchema = new Schema<IRestaurant>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    owner: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    restaurantAddress: {
      type: String,
      required: true,
      trim: true,
    },
    whatsappNumber: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    phoneNumber: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    ownerAddress: {
      type: String,
      required: true,
      trim: true,
    },
    timing: {
      type: String,
      required: true,
      trim: true,
    },
    fssaiPhotoSrc: {
      type: String,
      required: true,
    },
    panCardPhotoSrc: {
      type: String,
      required: true,
    },
    bankDetails: {
      type: bankDetailsSchema,
      required: true,
    },
    items: [
      {
        type: Schema.Types.ObjectId,
        ref: "Item",
      },
    ],
    orders: [
      {
        type: Schema.Types.ObjectId,
        ref: "Order",
      },
    ],
  },
  {
    timestamps: true,
  }
);

// Compound indexes for better query performance
restaurantSchema.index({ name: 1, owner: 1 });
restaurantSchema.index({ phoneNumber: 1, whatsappNumber: 1 });

export const Restaurant = mongoose.model<IRestaurant>(
  "Restaurant",
  restaurantSchema
);
