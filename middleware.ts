import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Get auth cookies
  const authToken = request.cookies.get("auth-token")?.value;
  const userId = request.cookies.get("user-id")?.value;

  console.log("🔍 Middleware: Processing request", {
    pathname,
    authToken: authToken ? "present" : "missing",
    userId: userId ? "present" : "missing",
  });

  // Public routes that don't require authentication
  const publicRoutes = ["/auth", "/api/auth", "/restaurant/requirements"];
  const isPublicRoute = publicRoutes.some((route) =>
    pathname.startsWith(route)
  );

  // Check if user is authenticated
  const isAuthenticated = !!(authToken && userId);

  console.log("🔍 Middleware: Auth check", {
    isAuthenticated,
    isPublicRoute,
    pathname,
  });

  // Check if this is a protected restaurant subroute
  // /restaurant is allowed, but /restaurant/* requires authentication
  const isRestaurantSubroute =
    pathname.startsWith("/restaurant/") && pathname !== "/restaurant";

  console.log("🔍 Middleware: Restaurant subroute check", {
    isRestaurantSubroute,
    pathname,
  });

  // If user is not authenticated and trying to access protected route
  if (
    !isAuthenticated &&
    !isPublicRoute &&
    pathname !== "/" &&
    isRestaurantSubroute
  ) {
    console.log("🔍 Middleware: Redirecting unauthenticated user to /auth");
    // Create response to redirect to auth page
    const response = NextResponse.redirect(new URL("/auth", request.url));

    // Set a cookie to remember where the user was trying to go
    response.cookies.set("redirect-path", pathname, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 5, // 5 minutes
    });

    return response;
  }

  // If user is going to /auth from /restaurant, set redirect to dashboard
  if (pathname === "/auth" && !isAuthenticated) {
    const referer = request.headers.get("referer");
    console.log("🔍 Middleware: Checking referrer for /auth", {
      referer,
      pathname,
    });

    if (referer) {
      const refererUrl = new URL(referer);
      console.log("🔍 Middleware: Referrer URL pathname:", refererUrl.pathname);

      if (refererUrl.pathname.startsWith("/restaurant")) {
        const redirectPath =
          refererUrl.pathname === "/restaurant"
            ? "/restaurant/dashboard"
            : refererUrl.pathname;

        console.log(
          "🔍 Middleware: Setting redirect-path cookie to",
          redirectPath
        );
        const response = NextResponse.next();
        response.cookies.set("redirect-path", redirectPath, {
          httpOnly: false,
          secure: process.env.NODE_ENV === "production",
          sameSite: "lax",
          maxAge: 60 * 5, // 5 minutes
        });
        return response;
      }
    } else {
      console.log("🔍 Middleware: No referrer header found");
    }
  }

  // If user is authenticated and trying to access auth page
  if (isAuthenticated && pathname === "/auth") {
    console.log(
      "🔍 Middleware: Redirecting authenticated user from /auth to /"
    );
    return NextResponse.redirect(new URL("/", request.url));
  }

  console.log("🔍 Middleware: Allowing request to proceed");
  // Allow authenticated users to visit any route, including the home page
  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public folder
     */
    "/((?!_next/static|_next/image|favicon.ico|public).*)",
  ],
};
