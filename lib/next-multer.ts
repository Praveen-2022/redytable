import { NextRequest } from "next/server";
import multer from "multer";
import { CloudinaryStorage } from "multer-storage-cloudinary";
import cloudinary from "./cloudinary";

// Configure Cloudinary storage
const storage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: "redytable/restaurants",
    allowed_formats: ["jpg", "jpeg", "png", "webp"],
    transformation: [
      { width: 800, height: 600, crop: "limit" },
      { quality: "auto" },
      { fetch_format: "auto" },
    ],
  } as any,
});

// Configure multer
const upload = multer({
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
  },
  fileFilter: (req, file, cb) => {
    // Check file type
    if (file.mimetype.startsWith("image/")) {
      cb(null, true);
    } else {
      cb(new Error("Only image files are allowed"));
    }
  },
});

// Function to handle file uploads in Next.js App Router
export const handleNextUpload = (req: NextRequest) => {
  return new Promise((resolve, reject) => {
    // Create a mock response object for multer
    const mockRes = {
      status: () => mockRes,
      json: () => mockRes,
    };

    upload.fields([
      { name: "fssaiPhoto", maxCount: 1 },
      { name: "panCardPhoto", maxCount: 1 },
    ])(req as any, mockRes as any, (err: any) => {
      if (err) {
        reject(err);
      } else {
        resolve(req);
      }
    });
  });
};

export default upload;
