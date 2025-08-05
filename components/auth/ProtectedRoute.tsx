import React, { useEffect, useState } from "react";
import { useAuthStore } from "@/lib/stores/auth-store";
import { useRouter } from "next/navigation";

interface ProtectedRouteProps {
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  children,
  fallback = (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="text-[#2E1A58] text-lg">Loading...</div>
    </div>
  ),
}) => {
  const { isAuthenticated, user, checkAuth } = useAuthStore();
  const router = useRouter();
  const [isChecking, setIsChecking] = useState(true);

  useEffect(() => {
    const verifyAuth = async () => {
      try {
        await checkAuth();
      } catch (error) {
        console.error("Auth check failed:", error);
      } finally {
        setIsChecking(false);
      }
    };

    verifyAuth();
  }, [checkAuth]);

  useEffect(() => {
    // Only redirect if we're done checking and user is not authenticated
    if (!isChecking && isAuthenticated === false && user === null) {
      console.log(
        "🔍 ProtectedRoute: Redirecting to /auth - user not authenticated"
      );
      router.push("/auth");
    }
  }, [isChecking, isAuthenticated, user, router]);

  console.log("🔍 ProtectedRoute: State", {
    isChecking,
    isAuthenticated,
    hasUser: !!user,
  });

  // Show loading while checking authentication
  if (isChecking) {
    return <>{fallback}</>;
  }

  // Show children if authenticated
  if (isAuthenticated && user) {
    console.log("🔍 ProtectedRoute: User authenticated, showing children");
    return <>{children}</>;
  }

  // Show loading while redirecting
  return <>{fallback}</>;
};

export default ProtectedRoute;
