import { NextRequest } from "next/server";
import { verifyUserAuth } from "@/lib/admin-auth";
import { successResponse } from "@/lib/api-response";

/**
 * GET /api/auth/me
 * Get current user information
 */
export async function GET(request: NextRequest) {
  try {
    // Verify user authentication
    const authResult = await verifyUserAuth(request);
    if (!authResult.success) {
      return authResult.error;
    }

    return successResponse(
      {
        user: authResult.data.user,
        isAuthenticated: true,
      },
      "User information retrieved successfully"
    );
  } catch (error) {
    console.error("GET /api/auth/me error:", error);
    return successResponse(
      {
        user: null,
        isAuthenticated: false,
      },
      "User not authenticated"
    );
  }
}
