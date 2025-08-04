import mongoose, { Schema, Document } from "mongoose";

export interface IUser extends Document {
  name: string;
  phoneNumber: string;
  cartCount: number;
  orders: mongoose.Types.ObjectId[];
  otp?: string;
  otpExpiry?: Date;
  isBlacklisted: boolean;
  isAdmin: boolean;
  isVerified: boolean;
  setOTP: (otp: string) => Promise<IUser>;
  verifyOTP: (otp: string) => boolean;
  clearOTP: () => Promise<IUser>;
  blacklist: () => Promise<IUser>;
  unblacklist: () => Promise<IUser>;
  promoteToAdmin: () => Promise<IUser>;
  demoteFromAdmin: () => Promise<IUser>;
  markAsVerified: () => Promise<IUser>;
}

const userSchema = new Schema<IUser>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },
    phoneNumber: {
      type: String,
      required: true,
      unique: true,
      match: /^[0-9]{10}$/,
      index: true,
    },
    cartCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    orders: [
      {
        type: Schema.Types.ObjectId,
        ref: "Order",
      },
    ],
    otp: {
      type: String,
      required: false,
    },
    otpExpiry: {
      type: Date,
      required: false,
    },
    isBlacklisted: {
      type: Boolean,
      default: false,
      index: true,
    },
    isAdmin: {
      type: Boolean,
      default: false,
      index: true,
    },
    isVerified: {
      type: Boolean,
      default: false,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

// TTL index to automatically remove expired OTPs
userSchema.index({ otpExpiry: 1 }, { expireAfterSeconds: 0 });

// Compound indexes for efficient queries
userSchema.index({ phoneNumber: 1, isBlacklisted: 1 });
userSchema.index({ isAdmin: 1, isBlacklisted: 1 });
userSchema.index({ isVerified: 1, isBlacklisted: 1 });

// Method to set OTP with expiry
userSchema.methods.setOTP = async function (otp: string): Promise<IUser> {
  this.otp = otp;
  this.otpExpiry = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes for development
  return await this.save();
};

// Method to verify OTP
userSchema.methods.verifyOTP = function (otp: string): boolean {
  if (!this.otp || !this.otpExpiry) {
    return false;
  }

  if (this.otp !== otp) {
    return false;
  }

  if (new Date() > this.otpExpiry) {
    return false;
  }

  return true;
};

// Method to clear OTP
userSchema.methods.clearOTP = async function (): Promise<IUser> {
  this.otp = undefined;
  this.otpExpiry = undefined;
  return await this.save();
};

// Method to blacklist user
userSchema.methods.blacklist = async function (): Promise<IUser> {
  this.isBlacklisted = true;
  return await this.save();
};

// Method to unblacklist user
userSchema.methods.unblacklist = async function (): Promise<IUser> {
  this.isBlacklisted = false;
  return await this.save();
};

// Method to promote user to admin
userSchema.methods.promoteToAdmin = async function (): Promise<IUser> {
  this.isAdmin = true;
  return await this.save();
};

// Method to demote user from admin
userSchema.methods.demoteFromAdmin = async function (): Promise<IUser> {
  this.isAdmin = false;
  return await this.save();
};

// Method to mark user as verified
userSchema.methods.markAsVerified = async function (): Promise<IUser> {
  this.isVerified = true;
  return await this.save();
};

export const User = mongoose.model<IUser>("User", userSchema);
