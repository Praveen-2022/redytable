import AuthForm from "@/components/auth/AuthForm";
import React from "react";

function AuthPage() {
  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center py-8 px-4">
      <div className="w-full max-w-md">
        <AuthForm />
      </div>
    </div>
  );
}

export default AuthPage;
