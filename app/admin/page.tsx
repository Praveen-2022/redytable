"use client";
import React, { useState, useEffect } from "react";
import { useAuthStore } from "@/lib/stores/auth-store";
import ProtectedRoute from "@/components/auth/ProtectedRoute";
import Link from "next/link";

function AdminDashboardPage() {
  const { user } = useAuthStore();
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalRestaurants: 0,
    pendingVerifications: 0,
    blacklistedUsers: 0,
    blacklistedRestaurants: 0,
  });

  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Fetch admin statistics
    const fetchStats = async () => {
      try {
        const response = await fetch("/api/admin/stats");
        if (response.ok) {
          const data = await response.json();
          setStats(data.data || data);
        }
      } catch (error) {
        console.error("Failed to fetch admin stats:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchStats();
  }, []);

  if (isLoading) {
    return (
      <ProtectedRoute>
        <div className="min-h-screen bg-gray-50 py-8 px-4">
          <div className="max-w-7xl mx-auto">
            <div className="bg-[#F4F3F8] rounded-lg p-8 text-[#2E1A58] shadow-lg">
              <div className="text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#2e1a58] mx-auto"></div>
                <p className="mt-4 text-[#2e1a58]">
                  Loading admin dashboard...
                </p>
              </div>
            </div>
          </div>
        </div>
      </ProtectedRoute>
    );
  }

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-gray-50 py-8 px-4">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-[#2e1a58] mb-2">
              Admin Dashboard
            </h1>
            <p className="text-gray-600">
              Welcome back, {user?.name || "Admin"}
            </p>
          </div>

          {/* Statistics Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6 mb-8">
            {/* Total Users */}
            <div className="bg-[#F4F3F8] rounded-lg p-6 text-[#2E1A58] shadow-lg border border-[#2e1a58]">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-[#2e1a58]">
                    Total Users
                  </p>
                  <p className="text-2xl font-bold text-[#2e1a58]">
                    {stats.totalUsers}
                  </p>
                </div>
                <div className="p-3 bg-[#2e1a58] rounded-full">
                  <svg
                    className="w-6 h-6 text-white"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z"
                    />
                  </svg>
                </div>
              </div>
            </div>

            {/* Total Restaurants */}
            <div className="bg-[#F4F3F8] rounded-lg p-6 text-[#2E1A58] shadow-lg border border-[#2e1a58]">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-[#2e1a58]">
                    Total Restaurants
                  </p>
                  <p className="text-2xl font-bold text-[#2e1a58]">
                    {stats.totalRestaurants}
                  </p>
                </div>
                <div className="p-3 bg-[#2e1a58] rounded-full">
                  <svg
                    className="w-6 h-6 text-white"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
                    />
                  </svg>
                </div>
              </div>
            </div>

            {/* Pending Verifications */}
            <div className="bg-[#F4F3F8] rounded-lg p-6 text-[#2E1A58] shadow-lg border border-[#2e1a58]">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-[#2e1a58]">
                    Pending Verifications
                  </p>
                  <p className="text-2xl font-bold text-[#2e1a58]">
                    {stats.pendingVerifications}
                  </p>
                </div>
                <div className="p-3 bg-[#2e1a58] rounded-full">
                  <svg
                    className="w-6 h-6 text-white"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                </div>
              </div>
            </div>

            {/* Blacklisted Users */}
            <div className="bg-[#F4F3F8] rounded-lg p-6 text-[#2E1A58] shadow-lg border border-[#2e1a58]">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-[#2e1a58]">
                    Blacklisted Users
                  </p>
                  <p className="text-2xl font-bold text-[#2e1a58]">
                    {stats.blacklistedUsers}
                  </p>
                </div>
                <div className="p-3 bg-[#2e1a58] rounded-full">
                  <svg
                    className="w-6 h-6 text-white"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728L5.636 5.636m12.728 12.728L18.364 5.636M5.636 18.364l12.728-12.728"
                    />
                  </svg>
                </div>
              </div>
            </div>

            {/* Blacklisted Restaurants */}
            <div className="bg-[#F4F3F8] rounded-lg p-6 text-[#2E1A58] shadow-lg border border-[#2e1a58]">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-[#2e1a58]">
                    Blacklisted Restaurants
                  </p>
                  <p className="text-2xl font-bold text-[#2e1a58]">
                    {stats.blacklistedRestaurants}
                  </p>
                </div>
                <div className="p-3 bg-[#2e1a58] rounded-full">
                  <svg
                    className="w-6 h-6 text-white"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Users Management */}
            <div className="bg-[#F4F3F8] rounded-lg p-6 text-[#2E1A58] shadow-lg border border-[#2e1a58]">
              <h2 className="text-xl font-bold text-[#2e1a58] mb-4">
                Users Management
              </h2>
              <p className="text-gray-600 mb-4">
                Manage all registered users, view their details, and control
                access.
              </p>
              <Link
                href="/admin/users"
                className="flex items-center p-3 bg-white rounded-lg hover:bg-gray-50 transition-colors border border-[#2e1a58]"
              >
                <svg
                  className="w-5 h-5 text-[#2e1a58] mr-3"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z"
                  />
                </svg>
                <span className="text-[#2e1a58] font-medium">Manage Users</span>
              </Link>
            </div>

            {/* Restaurants Management */}
            <div className="bg-[#F4F3F8] rounded-lg p-6 text-[#2E1A58] shadow-lg border border-[#2e1a58]">
              <h2 className="text-xl font-bold text-[#2e1a58] mb-4">
                Restaurants Management
              </h2>
              <p className="text-gray-600 mb-4">
                Review restaurant applications, verify documents, and manage
                restaurant status.
              </p>
              <Link
                href="/admin/restaurants"
                className="flex items-center p-3 bg-white rounded-lg hover:bg-gray-50 transition-colors border border-[#2e1a58]"
              >
                <svg
                  className="w-5 h-5 text-[#2e1a58] mr-3"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
                  />
                </svg>
                <span className="text-[#2e1a58] font-medium">
                  Manage Restaurants
                </span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
}

export default AdminDashboardPage;
