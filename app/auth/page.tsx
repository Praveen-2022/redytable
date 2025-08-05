import AuthForm from "@/components/auth/AuthForm";
import React from "react";

function page() {
  return (
    <div className="w-screen min-h-screen flex items-center justify-center bg-white">
      <img src="/media/logo.jpg" alt="logo" className="w-10 h-10" />
      <h3 className="text-2xl font-bold">Fresh food delivered in minutes</h3>
      <AuthForm />
    </div>
  );
}

export default page;
