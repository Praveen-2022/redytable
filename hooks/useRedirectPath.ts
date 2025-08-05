import { useEffect } from "react";
import { useAuthStore } from "@/lib/stores/auth-store";

export const useRedirectPath = () => {
  const {
    setRedirectPath,
    getRedirectPath,
    clearRedirectPath,
    setAuthReferrer,
    getAuthReferrer,
    clearAuthReferrer,
  } = useAuthStore();

  useEffect(() => {
    // Only run this hook on the /auth page
    if (window.location.pathname !== "/auth") {
      return;
    }

    // Get redirect path from cookies on component mount
    const getCookieValue = (name: string) => {
      const value = `; ${document.cookie}`;
      const parts = value.split(`; ${name}=`);
      if (parts.length === 2) return parts.pop()?.split(";").shift();
      return null;
    };

    const redirectPath = getCookieValue("redirect-path");
    const authReferrer = getCookieValue("auth-referrer");

    // If no cookies exist, don't do anything
    if (!redirectPath && !authReferrer) {
      console.log("🔍 useRedirectPath: No cookies found, returning early");
      return;
    }

    console.log("🔍 useRedirectPath: Reading cookies on mount");
    console.log("🔍 useRedirectPath: Current cookies:", document.cookie);
    console.log("🔍 useRedirectPath: Found redirectPath:", redirectPath);
    console.log("🔍 useRedirectPath: Found authReferrer:", authReferrer);
    console.log(
      "🔍 useRedirectPath: Current pathname:",
      window.location.pathname
    );

    // Store the values in state
    if (redirectPath) {
      console.log(
        "🔀 Auth page: Found redirect path from cookie:",
        redirectPath
      );
      setRedirectPath(redirectPath);
    }

    if (authReferrer) {
      console.log(
        "🔀 Auth page: Found auth referrer from cookie:",
        authReferrer
      );
      setAuthReferrer(authReferrer);
    }

    // Clear the cookies after storing the values
    console.log("🔍 useRedirectPath: On /auth page, clearing cookies");
    document.cookie =
      "redirect-path=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
    document.cookie =
      "auth-referrer=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
    console.log("🔍 useRedirectPath: Current cookies:", document.cookie);
    console.log("🔍 useRedirectPath: Found redirectPath:", redirectPath);
    console.log("🔍 useRedirectPath: Found authReferrer:", authReferrer);
  }, [setRedirectPath, setAuthReferrer]);

  return {
    getRedirectPath,
    clearRedirectPath,
    getAuthReferrer,
    clearAuthReferrer,
    setAuthReferrer,
  };
};
