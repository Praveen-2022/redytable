"use client";
import React from "react";
import { useAuthStore } from "@/lib/stores/auth-store";
import Link from "next/link";

export default function HomePage() {
  const { isAuthenticated, user } = useAuthStore();

  if (isAuthenticated && user) {
    return (
      <div className="min-h-screen bg-gray-50 py-8 px-4">
        <div className="max-w-4xl mx-auto">
          <div className="bg-white rounded-lg p-8 shadow-lg">
            <h1 className="text-3xl font-bold text-[#2E1A58] mb-6">
              Welcome back, {user.name}! 👋
            </h1>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
              <div className="bg-[#F4F3F8] rounded-lg p-6">
                <h2 className="text-xl font-semibold text-[#2E1A58] mb-4">
                  Restaurant Dashboard
                </h2>
                <p className="text-gray-600 mb-4">
                  Manage your restaurant operations, view orders, and track
                  revenue.
                </p>
                <Link
                  href="/restaurant/dashboard"
                  className="inline-block bg-[#2E1A58] text-white px-6 py-3 rounded-md font-medium hover:bg-[#1a0f3a] transition-colors"
                >
                  Go to Dashboard
                </Link>
              </div>

              <div className="bg-[#F4F3F8] rounded-lg p-6">
                <h2 className="text-xl font-semibold text-[#2E1A58] mb-4">
                  Quick Actions
                </h2>
                <div className="space-y-3">
                  <button className="w-full text-left p-3 bg-white rounded-md hover:bg-gray-50 transition-colors">
                    📊 View Analytics
                  </button>
                  <button className="w-full text-left p-3 bg-white rounded-md hover:bg-gray-50 transition-colors">
                    📋 Manage Menu
                  </button>
                  <button className="w-full text-left p-3 bg-white rounded-md hover:bg-gray-50 transition-colors">
                    📞 Customer Support
                  </button>
                </div>
              </div>
            </div>

            <div className="bg-gray-50 rounded-lg p-6">
              <h3 className="text-lg font-semibold text-[#2E1A58] mb-4">
                Recent Activity
              </h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 bg-white rounded-md">
                  <span className="text-gray-700">Last login</span>
                  <span className="text-sm text-gray-500">Just now</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-white rounded-md">
                  <span className="text-gray-700">Phone number</span>
                  <span className="text-sm text-gray-500">
                    +91 {user.phoneNumber}
                  </span>
                </div>
                <div className="flex items-center justify-between p-3 bg-white rounded-md">
                  <span className="text-gray-700">Account status</span>
                  <span className="text-sm text-green-600 font-medium">
                    Verified
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-lg p-8 shadow-lg text-center">
          <h1 className="text-3xl font-bold text-[#2E1A58] mb-6">
            Welcome to RedyTable
          </h1>

          <p className="text-gray-600 mb-8 text-lg">
            The modern restaurant management platform that helps you grow your
            business.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className="text-center">
              <div className="text-4xl mb-4">🍽️</div>
              <h3 className="text-lg font-semibold text-[#2E1A58] mb-2">
                Menu Management
              </h3>
              <p className="text-gray-600">
                Easily manage your menu items, prices, and availability.
              </p>
            </div>

            <div className="text-center">
              <div className="text-4xl mb-4">📊</div>
              <h3 className="text-lg font-semibold text-[#2E1A58] mb-2">
                Analytics & Reports
              </h3>
              <p className="text-gray-600">
                Track your sales, orders, and business performance.
              </p>
            </div>

            <div className="text-center">
              <div className="text-4xl mb-4">🚀</div>
              <h3 className="text-lg font-semibold text-[#2E1A58] mb-2">
                Order Management
              </h3>
              <p className="text-gray-600">
                Streamline your order processing and delivery.
              </p>
            </div>
          </div>

          <div className="space-y-4">
            <Link
              href="/auth"
              className="inline-block bg-[#2E1A58] text-white px-8 py-4 rounded-md font-medium hover:bg-[#1a0f3a] transition-colors text-lg"
            >
              Get Started
            </Link>

            <div className="text-sm text-gray-500">
              Already have an account?{" "}
              <Link
                href="/auth"
                className="text-[#2E1A58] font-semibold hover:underline"
              >
                Sign in
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
