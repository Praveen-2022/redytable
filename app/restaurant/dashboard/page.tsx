"use client";
import React, { useState, useEffect } from "react";
import { useAuthStore } from "@/lib/stores/auth-store";
import { useRestaurant } from "@/hooks/useRestaurant";
import ProtectedRoute from "@/components/auth/ProtectedRoute";

function DashboardPage() {
  const { user, logout } = useAuthStore();
  const [profileData, setProfileData] = useState({
    name: "",
    restaurantAddress: "",
    timing: "",
    restaurantName: "",
    whatsappNo: "",
    phoneNo: "",
  });

  // Fetch restaurant data
  const { data: restaurantData, isLoading, error } = useRestaurant(user?._id);

  useEffect(() => {
    // If restaurant data is available, populate the form
    if (restaurantData?.data) {
      const restaurant = restaurantData.data;
      console.log("🔍 Dashboard: Received restaurant data:", restaurant);
      console.log("🔍 Dashboard: Restaurant owner:", restaurant.owner);
      console.log("🔍 Dashboard: Restaurant fields:", {
        name: restaurant.name,
        restaurantAddress: restaurant.restaurantAddress,
        timing: restaurant.timing,
        whatsappNumber: restaurant.whatsappNumber,
        phoneNumber: restaurant.phoneNumber,
      });

      setProfileData({
        name: restaurant.owner?.name || "",
        restaurantAddress: restaurant.restaurantAddress || "",
        timing: restaurant.timing || "",
        restaurantName: restaurant.name || "",
        whatsappNo: restaurant.whatsappNumber || "",
        phoneNo: restaurant.phoneNumber || "",
      });
    }
  }, [restaurantData]);

  const handleEditProfile = () => {
    // Redirect to registration page with edit mode
    window.location.href = "/restaurant/registeration?mode=edit";
  };

  const handleLogout = async () => {
    await logout();
    // The middleware will handle the redirect
  };

  if (isLoading) {
    return (
      <ProtectedRoute>
        <div className="min-h-screen bg-gray-50 py-8 px-4">
          <div className="max-w-4xl mx-auto">
            <div className="bg-[#F4F3F8] rounded-lg p-8 text-[#2E1A58] shadow-lg">
              <div className="text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#2e1a58] mx-auto"></div>
                <p className="mt-4 text-[#2e1a58]">
                  Loading restaurant data...
                </p>
              </div>
            </div>
          </div>
        </div>
      </ProtectedRoute>
    );
  }

  // Handle case where user doesn't have a restaurant yet
  if (error || !restaurantData?.data) {
    return (
      <ProtectedRoute>
        <div className="min-h-screen bg-gray-50 py-8 px-4">
          <div className="max-w-4xl mx-auto">
            <div className="bg-[#F4F3F8] rounded-lg p-8 text-[#2E1A58] shadow-lg">
              <div className="text-center">
                <div className="mb-6">
                  <svg
                    className="mx-auto h-16 w-16 text-[#2e1a58] mb-4"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={1}
                      d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
                    />
                  </svg>
                </div>
                <h2 className="text-2xl font-bold text-[#2e1a58] mb-4">
                  No Restaurant Found
                </h2>
                <p className="text-gray-600 mb-6">
                  You haven't registered a restaurant yet. Please register your
                  restaurant to access the dashboard.
                </p>
                <div className="flex justify-center space-x-4">
                  <button
                    onClick={() =>
                      (window.location.href = "/restaurant/registeration")
                    }
                    className="bg-[#2e1a58] text-white px-6 py-3 rounded-md font-medium hover:bg-[#1a0f3a] transition-colors"
                  >
                    Register Restaurant
                  </button>
                  <button
                    onClick={() => (window.location.href = "/")}
                    className="bg-gray-500 text-white px-6 py-3 rounded-md font-medium hover:bg-gray-600 transition-colors"
                  >
                    Go to Home
                  </button>
                </div>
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
        <div className="max-w-4xl mx-auto">
          <div className="bg-[#F4F3F8] rounded-lg p-8 text-[#2E1A58] shadow-lg">
            {/* Profile Details Section */}
            <div className="mb-8">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-[#2e1a58]">
                  Profile Details
                </h2>
                <button
                  onClick={handleEditProfile}
                  className="bg-[#2e1a58] text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-[#1a0f3a] transition-colors"
                >
                  Edit Profile
                </button>
              </div>

              {/* Verification Status */}
              <div className="mb-6 p-4 bg-white border border-[#2e1a58] rounded-lg">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <span className="text-[#2e1a58] font-medium">
                      Verification Status:
                    </span>
                    <span
                      className={`px-3 py-1 rounded-full text-sm font-medium ${
                        restaurantData.data.isVerified === "verified"
                          ? "bg-green-100 text-green-800 border border-green-200"
                          : restaurantData.data.isVerified === "rejected"
                          ? "bg-red-100 text-red-800 border border-red-200"
                          : "bg-yellow-100 text-yellow-800 border border-yellow-200"
                      }`}
                    >
                      {restaurantData.data.isVerified === "verified"
                        ? "✅ Verified"
                        : restaurantData.data.isVerified === "rejected"
                        ? "❌ Rejected"
                        : "⏳ Pending Review"}
                    </span>
                  </div>
                  <div className="text-sm text-gray-600">
                    {restaurantData.data.isVerified === "verified"
                      ? "Your restaurant is verified and ready to accept orders"
                      : restaurantData.data.isVerified === "rejected"
                      ? "Your restaurant application was rejected"
                      : "Your application is under review. This usually takes 1-2 business days"}
                  </div>
                </div>
                {restaurantData.data.isVerified === "rejected" &&
                  restaurantData.data.rejectionReason && (
                    <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded-md">
                      <div className="text-sm text-red-800">
                        <span className="font-medium">Rejection Reason:</span>{" "}
                        {restaurantData.data.rejectionReason}
                      </div>
                    </div>
                  )}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Left Column */}
                <div className="space-y-4">
                  <div>
                    <label className="block text-[#2e1a58] font-medium mb-2">
                      Name
                    </label>
                    <div className="w-full px-3 py-2 border border-[#2e1a58] rounded-md bg-gray-100 text-[#2e1a58]">
                      {profileData.name || "Not available"}
                    </div>
                  </div>

                  <div>
                    <label className="block text-[#2e1a58] font-medium mb-2">
                      Restaurant address
                    </label>
                    <div className="w-full px-3 py-2 border border-[#2e1a58] rounded-md bg-gray-100 text-[#2e1a58]">
                      {profileData.restaurantAddress || "Not available"}
                    </div>
                  </div>

                  <div>
                    <label className="block text-[#2e1a58] font-medium mb-2">
                      Timing
                    </label>
                    <div className="w-full px-3 py-2 border border-[#2e1a58] rounded-md bg-gray-100 text-[#2e1a58]">
                      {profileData.timing || "Not available"}
                    </div>
                  </div>
                </div>

                {/* Right Column */}
                <div className="space-y-4">
                  <div>
                    <label className="block text-[#2e1a58] font-medium mb-2">
                      Restaurant name
                    </label>
                    <div className="w-full px-3 py-2 border border-[#2e1a58] rounded-md bg-gray-100 text-[#2e1a58]">
                      {profileData.restaurantName || "Not available"}
                    </div>
                  </div>

                  <div>
                    <label className="block text-[#2e1a58] font-medium mb-2">
                      Whatsapp no.
                    </label>
                    <div className="w-full px-3 py-2 border border-[#2e1a58] rounded-md bg-gray-100 text-[#2e1a58]">
                      {profileData.whatsappNo || "Not available"}
                    </div>
                  </div>

                  <div>
                    <label className="block text-[#2e1a58] font-medium mb-2">
                      Phone No.
                    </label>
                    <div className="w-full px-3 py-2 border border-[#2e1a58] rounded-md bg-gray-100 text-[#2e1a58]">
                      {profileData.phoneNo || "Not available"}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Business Revenue Section */}
            <div className="mb-8">
              <h2 className="text-2xl font-bold text-[#2e1a58] mb-6">
                Business Revenue
              </h2>
              <div className="bg-white border border-[#2e1a58] rounded-lg p-6">
                <div className="flex justify-between items-start mb-4">
                  <h3 className="text-lg font-semibold text-[#2e1a58]">
                    Revenue Overview
                  </h3>
                  <button className="bg-[#2e1a58] text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-[#1a0f3a] transition-colors">
                    History
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {/* Today */}
                  <div className="text-center p-4 bg-gray-50 rounded-lg">
                    <h4 className="text-[#2e1a58] font-semibold mb-2">Today</h4>
                    <div className="text-2xl font-bold text-[#2e1a58] mb-1">
                      ₹0
                    </div>
                    <div className="text-sm text-gray-600">0 orders</div>
                  </div>

                  {/* This Week */}
                  <div className="text-center p-4 bg-gray-50 rounded-lg">
                    <h4 className="text-[#2e1a58] font-semibold mb-2">
                      This Week
                    </h4>
                    <div className="text-2xl font-bold text-[#2e1a58] mb-1">
                      ₹0
                    </div>
                    <div className="text-sm text-gray-600">0 orders</div>
                  </div>

                  {/* This Month */}
                  <div className="text-center p-4 bg-gray-50 rounded-lg">
                    <h4 className="text-[#2e1a58] font-semibold mb-2">
                      This Month
                    </h4>
                    <div className="text-2xl font-bold text-[#2e1a58] mb-1">
                      ₹0
                    </div>
                    <div className="text-sm text-gray-600">0 orders</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex justify-end space-x-4">
              <button
                onClick={handleLogout}
                className="bg-red-600 text-white px-6 py-3 rounded-md font-medium hover:bg-red-700 transition-colors"
              >
                Log Out
              </button>
              <button
                onClick={() => (window.location.href = "/")}
                className="bg-[#2e1a58] text-white px-6 py-3 rounded-md font-medium hover:bg-[#1a0f3a] transition-colors"
              >
                Go to Home
              </button>
            </div>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
}

export default DashboardPage;
