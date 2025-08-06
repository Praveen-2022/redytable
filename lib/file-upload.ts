import { NextRequest } from "next/server";
import cloudinary from "./cloudinary";

// Function to upload file to Cloudinary
export const uploadToCloudinary = async (
  file: File,
  folder: string = "redytable/restaurants"
) => {
  try {
    // Convert file to buffer
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Upload to Cloudinary
    const result = await new Promise((resolve, reject) => {
      cloudinary.uploader
        .upload_stream(
          {
            folder: folder,
            resource_type: "auto",
            transformation: [
              { width: 800, height: 600, crop: "limit" },
              { quality: "auto" },
              { fetch_format: "auto" },
            ],
          },
          (error, result) => {
            if (error) {
              reject(error);
            } else {
              resolve(result);
            }
          }
        )
        .end(buffer);
    });

    return result;
  } catch (error) {
    console.error("Cloudinary upload error:", error);
    throw new Error("Failed to upload file to Cloudinary");
  }
};

// Function to handle multiple file uploads
export const handleMultipleFileUploads = async (formData: FormData) => {
  const uploads: { [key: string]: any } = {};

  // Handle FSSAI Photo
  const fssaiPhoto = formData.get("fssaiPhoto") as File;
  if (fssaiPhoto) {
    if (!fssaiPhoto.type.startsWith("image/")) {
      throw new Error("FSSAI Photo must be an image file");
    }
    if (fssaiPhoto.size > 5 * 1024 * 1024) {
      throw new Error("FSSAI Photo must be less than 5MB");
    }
    uploads.fssaiPhotoSrc = await uploadToCloudinary(fssaiPhoto);
  }

  // Handle PAN Card Photo
  const panCardPhoto = formData.get("panCardPhoto") as File;
  if (panCardPhoto) {
    if (!panCardPhoto.type.startsWith("image/")) {
      throw new Error("PAN Card Photo must be an image file");
    }
    if (panCardPhoto.size > 5 * 1024 * 1024) {
      throw new Error("PAN Card Photo must be less than 5MB");
    }
    uploads.panCardPhotoSrc = await uploadToCloudinary(panCardPhoto);
  }

  return uploads;
};

// Function to handle optional file uploads (for updates)
export const handleOptionalFileUploads = async (formData: FormData) => {
  const uploads: { [key: string]: any } = {};

  // Handle FSSAI Photo (optional)
  const fssaiPhoto = formData.get("fssaiPhoto") as File;
  if (fssaiPhoto && fssaiPhoto.size > 0) {
    if (!fssaiPhoto.type.startsWith("image/")) {
      throw new Error("FSSAI Photo must be an image file");
    }
    if (fssaiPhoto.size > 5 * 1024 * 1024) {
      throw new Error("FSSAI Photo must be less than 5MB");
    }
    uploads.fssaiPhotoSrc = await uploadToCloudinary(fssaiPhoto);
  }

  // Handle PAN Card Photo (optional)
  const panCardPhoto = formData.get("panCardPhoto") as File;
  if (panCardPhoto && panCardPhoto.size > 0) {
    if (!panCardPhoto.type.startsWith("image/")) {
      throw new Error("PAN Card Photo must be an image file");
    }
    if (panCardPhoto.size > 5 * 1024 * 1024) {
      throw new Error("PAN Card Photo must be less than 5MB");
    }
    uploads.panCardPhotoSrc = await uploadToCloudinary(panCardPhoto);
  }

  return uploads;
};

// Function to validate required files
export const validateRequiredFiles = (formData: FormData) => {
  const errors: string[] = [];

  const fssaiPhoto = formData.get("fssaiPhoto") as File;
  if (!fssaiPhoto || fssaiPhoto.size === 0) {
    errors.push("FSSAI Photo is required");
  }

  const panCardPhoto = formData.get("panCardPhoto") as File;
  if (!panCardPhoto || panCardPhoto.size === 0) {
    errors.push("PAN Card Photo is required");
  }

  return errors;
};

// Function to extract form data excluding files and handle nested objects
export const extractFormData = (formData: FormData) => {
  const data: { [key: string]: any } = {};

  for (const [key, value] of formData.entries()) {
    if (key !== "fssaiPhoto" && key !== "panCardPhoto") {
      // Handle nested form data like bankDetails[accountName]
      if (key.includes("[") && key.includes("]")) {
        const [parentKey, childKey] = key.split("[");
        const cleanChildKey = childKey.replace("]", "");

        if (!data[parentKey]) {
          data[parentKey] = {};
        }
        data[parentKey][cleanChildKey] = value;
      } else {
        data[key] = value;
      }
    }
  }

  return data;
};
