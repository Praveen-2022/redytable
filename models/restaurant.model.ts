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
  isBlacklisted: boolean;
  isVerified: "verified" | "rejected" | "pending";
  rejectionReason?: string;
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
    isBlacklisted: {
      type: Boolean,
      default: false,
      index: true,
    },
    isVerified: {
      type: String,
      enum: ["verified", "rejected", "pending"],
      default: "pending",
      index: true,
    },
    rejectionReason: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

// Compound indexes for better query performance
restaurantSchema.index({ name: 1, owner: 1 });
restaurantSchema.index({ phoneNumber: 1, whatsappNumber: 1 });
restaurantSchema.index({ isBlacklisted: 1, name: 1 });
restaurantSchema.index({ isVerified: 1, createdAt: -1 });

// Method to blacklist restaurant
restaurantSchema.methods.blacklist = function () {
  this.isBlacklisted = true;
  return this.save();
};

// Method to unblacklist restaurant
restaurantSchema.methods.unblacklist = function () {
  this.isBlacklisted = false;
  return this.save();
};

// Method to verify restaurant
restaurantSchema.methods.verify = function () {
  this.isVerified = "verified";
  return this.save();
};

// Method to reject restaurant
restaurantSchema.methods.reject = function () {
  this.isVerified = "rejected";
  return this.save();
};

export const Restaurant = mongoose.model<IRestaurant>(
  "Restaurant",
  restaurantSchema
);
