"use client";
import React, { useState, useEffect } from "react";
import { useAuthStore } from "@/lib/stores/auth-store";
import ProtectedRoute from "@/components/auth/ProtectedRoute";
import Link from "next/link";

interface User {
  _id: string;
  name: string;
  phoneNumber: string;
  email?: string;
  isBlacklisted: boolean;
  createdAt: string;
  restaurants?: Array<{
    _id: string;
    name: string;
    isVerified: string;
  }>;
}

function UsersManagementPage() {
  const { user } = useAuthStore();
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState<
    "all" | "blacklisted" | "active"
  >("all");

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const response = await fetch("/api/admin/users");
      if (response.ok) {
        const data = await response.json();
        setUsers(data.data?.users || data.users || []);
      }
    } catch (error) {
      console.error("Failed to fetch users:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleBlacklistToggle = async (
    userId: string,
    currentStatus: boolean
  ) => {
    try {
      const response = await fetch(`/api/admin/users/${userId}/blacklist`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          isBlacklisted: !currentStatus,
        }),
      });

      if (response.ok) {
        // Update the user in the local state
        setUsers((prevUsers) =>
          prevUsers.map((user) =>
            user._id === userId
              ? { ...user, isBlacklisted: !currentStatus }
              : user
          )
        );
      }
    } catch (error) {
      console.error("Failed to update user blacklist status:", error);
    }
  };

  const filteredUsers = users.filter((user) => {
    const matchesSearch =
      user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.phoneNumber.includes(searchTerm) ||
      (user.email &&
        user.email.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesFilter =
      filterStatus === "all" ||
      (filterStatus === "blacklisted" && user.isBlacklisted) ||
      (filterStatus === "active" && !user.isBlacklisted);

    return matchesSearch && matchesFilter;
  });

  if (isLoading) {
    return (
      <ProtectedRoute>
        <div className="min-h-screen bg-gray-50 py-8 px-4">
          <div className="max-w-7xl mx-auto">
            <div className="bg-[#F4F3F8] rounded-lg p-8 text-[#2E1A58] shadow-lg">
              <div className="text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#2e1a58] mx-auto"></div>
                <p className="mt-4 text-[#2e1a58]">Loading users...</p>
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
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold text-[#2e1a58] mb-2">
                  Users Management
                </h1>
                <p className="text-gray-600">Manage all registered users</p>
              </div>
              <Link
                href="/admin"
                className="bg-[#2e1a58] text-white px-4 py-2 rounded-md hover:bg-[#1a0f3a] transition-colors"
              >
                Back to Dashboard
              </Link>
            </div>
          </div>

          {/* Filters and Search */}
          <div className="bg-[#F4F3F8] rounded-lg p-6 text-[#2E1A58] shadow-lg border border-[#2e1a58] mb-6">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1">
                <input
                  type="text"
                  placeholder="Search by name, phone, or email..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full px-4 py-2 border border-[#2e1a58] rounded-md bg-white focus:outline-none focus:ring-2 focus:ring-[#2e1a58]"
                />
              </div>
              <div className="flex gap-2">
                <select
                  value={filterStatus}
                  onChange={(e) =>
                    setFilterStatus(
                      e.target.value as "all" | "blacklisted" | "active"
                    )
                  }
                  className="px-4 py-2 border border-[#2e1a58] rounded-md bg-white focus:outline-none focus:ring-2 focus:ring-[#2e1a58]"
                >
                  <option value="all">All Users</option>
                  <option value="active">Active Users</option>
                  <option value="blacklisted">Blacklisted Users</option>
                </select>
              </div>
            </div>
          </div>

          {/* Users Table */}
          <div className="bg-[#F4F3F8] rounded-lg text-[#2E1A58] shadow-lg border border-[#2e1a58] overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-[#2e1a58]">
                <thead className="bg-[#2e1a58]">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-white uppercase tracking-wider">
                      User
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-white uppercase tracking-wider">
                      Contact
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-white uppercase tracking-wider">
                      Restaurants
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-white uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-white uppercase tracking-wider">
                      Joined
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-white uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-[#F4F3F8] divide-y divide-[#2e1a58]">
                  {filteredUsers.map((user) => (
                    <tr
                      key={user._id}
                      className="hover:bg-white hover:bg-opacity-50"
                    >
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="flex-shrink-0 h-10 w-10">
                            <div className="h-10 w-10 rounded-full bg-[#2e1a58] flex items-center justify-center">
                              <span className="text-white font-medium text-sm">
                                {user.name.charAt(0).toUpperCase()}
                              </span>
                            </div>
                          </div>
                          <div className="ml-4">
                            <div className="text-sm font-medium text-[#2e1a58]">
                              {user.name}
                            </div>
                            <div className="text-sm text-gray-600">
                              ID: {user._id}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-[#2e1a58]">
                          {user.phoneNumber}
                        </div>
                        {user.email && (
                          <div className="text-sm text-gray-600">
                            {user.email}
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-[#2e1a58]">
                          {user.restaurants?.length || 0} restaurant(s)
                        </div>
                        {user.restaurants && user.restaurants.length > 0 && (
                          <div className="text-xs text-gray-600">
                            {user.restaurants.map((restaurant) => (
                              <div
                                key={restaurant._id}
                                className="flex items-center gap-1"
                              >
                                <span>{restaurant.name}</span>
                                <span
                                  className={`px-1 py-0.5 rounded text-xs ${
                                    restaurant.isVerified === "verified"
                                      ? "bg-green-100 text-green-800"
                                      : restaurant.isVerified === "rejected"
                                      ? "bg-red-100 text-red-800"
                                      : "bg-yellow-100 text-yellow-800"
                                  }`}
                                >
                                  {restaurant.isVerified}
                                </span>
                              </div>
                            ))}
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                            user.isBlacklisted
                              ? "bg-red-100 text-red-800"
                              : "bg-green-100 text-green-800"
                          }`}
                        >
                          {user.isBlacklisted ? "Blacklisted" : "Active"}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                        {new Date(user.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <button
                          onClick={() =>
                            handleBlacklistToggle(user._id, user.isBlacklisted)
                          }
                          className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${
                            user.isBlacklisted
                              ? "bg-green-600 text-white hover:bg-green-700"
                              : "bg-red-600 text-white hover:bg-red-700"
                          }`}
                        >
                          {user.isBlacklisted ? "Unblacklist" : "Blacklist"}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Empty State */}
          {filteredUsers.length === 0 && (
            <div className="text-center py-12 bg-[#F4F3F8] rounded-lg border border-[#2e1a58]">
              <svg
                className="mx-auto h-12 w-12 text-[#2e1a58]"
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
              <h3 className="mt-2 text-sm font-medium text-[#2e1a58]">
                No users found
              </h3>
              <p className="mt-1 text-sm text-gray-600">
                {searchTerm || filterStatus !== "all"
                  ? "Try adjusting your search or filter criteria."
                  : "No users have been registered yet."}
              </p>
            </div>
          )}
        </div>
      </div>
    </ProtectedRoute>
  );
}

export default UsersManagementPage;
