import { NextRequest, NextResponse } from "next/server";
import { successResponse } from "@/lib/api-response";
import { clearAuthCookies } from "@/lib/jwt";

/**
 * POST /api/auth/logout
 * Logout user and clear authentication cookies
 */
export async function POST(request: NextRequest) {
  try {
    // Create response
    const response = NextResponse.json(
      {
        success: true,
        data: {
          message: "Logout successful",
        },
      },
      { status: 200 }
    );

    // Clear authentication cookies
    clearAuthCookies(response);

    return response;
  } catch (error) {
    console.error("POST /api/auth/logout error:", error);

    // Even if there's an error, try to clear cookies
    const response = NextResponse.json(
      {
        success: true,
        data: {
          message: "Logout successful",
        },
      },
      { status: 200 }
    );

    clearAuthCookies(response);
    return response;
  }
}
