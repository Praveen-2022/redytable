import { NextRequest, NextResponse } from "next/server";
import { uploadRestaurantDocs } from "./multer";

// Helper function to handle file uploads in Next.js API routes
export const handleFileUpload = (req: NextRequest) => {
  return new Promise((resolve, reject) => {
    uploadRestaurantDocs(req as any, {} as any, (err: any) => {
      if (err) {
        reject(err);
      } else {
        resolve(req);
      }
    });
  });
};

// Helper function to extract file URLs from uploaded files
export const extractFileUrls = (req: any) => {
  const files = req.files;
  const urls: { [key: string]: string } = {};

  if (files) {
    if (files.fssaiPhoto && files.fssaiPhoto[0]) {
      urls.fssaiPhotoSrc = files.fssaiPhoto[0].path;
    }
    if (files.panCardPhoto && files.panCardPhoto[0]) {
      urls.panCardPhotoSrc = files.panCardPhoto[0].path;
    }
  }

  return urls;
};

// Helper function to validate required files
export const validateRequiredFiles = (files: any) => {
  const errors: string[] = [];

  if (!files.fssaiPhoto || !files.fssaiPhoto[0]) {
    errors.push("FSSAI Photo is required");
  }

  if (!files.panCardPhoto || !files.panCardPhoto[0]) {
    errors.push("PAN Card Photo is required");
  }

  return errors;
};
