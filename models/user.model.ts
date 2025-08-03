import mongoose, { Schema, Document } from "mongoose";

export interface IUser extends Document {
  name: string;
  phoneNumber: string;
  cartCount: number;
  orders: mongoose.Types.ObjectId[];
  otp?: string;
  otpExpiry?: Date;
}

const userSchema = new Schema<IUser>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    phoneNumber: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      index: true,
      match: /^[0-9]{10}$/, // 10 digit validation
    },
    cartCount: {
      type: Number,
      default: 0,
    },
    orders: [
      {
        type: Schema.Types.ObjectId,
        ref: "Order",
      },
    ],
    otp: {
      type: String,
      sparse: true,
    },
    otpExpiry: {
      type: Date,
      sparse: true,
    },
  },
  {
    timestamps: true,
  }
);

// Index for OTP queries
userSchema.index({ phoneNumber: 1, otp: 1 });
userSchema.index({ otpExpiry: 1 }, { expireAfterSeconds: 0 }); // TTL index for auto-deletion

// Method to set OTP with 2-minute expiration
userSchema.methods.setOTP = function (otp: string) {
  this.otp = otp;
  this.otpExpiry = new Date(Date.now() + 2 * 60 * 1000); // 2 minutes
  return this.save();
};

// Method to verify OTP
userSchema.methods.verifyOTP = function (otp: string): boolean {
  if (!this.otp || !this.otpExpiry) return false;
  if (this.otpExpiry < new Date()) return false;
  return this.otp === otp;
};

// Method to clear OTP
userSchema.methods.clearOTP = function () {
  this.otp = undefined;
  this.otpExpiry = undefined;
  return this.save();
};

export const User = mongoose.model<IUser>("User", userSchema);
