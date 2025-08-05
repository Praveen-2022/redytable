import React, { useEffect } from "react";
import { useAuthStore } from "@/lib/stores/auth-store";
import { useRedirectPath } from "@/hooks/useRedirectPath";

interface AuthProviderProps {
  children: React.ReactNode;
}

const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const { checkAuth } = useAuthStore();

  // Initialize redirect path from cookies
  useRedirectPath();

  useEffect(() => {
    // Check authentication status when the app loads
    checkAuth();
  }, [checkAuth]);

  return <>{children}</>;
};

export default AuthProvider;
