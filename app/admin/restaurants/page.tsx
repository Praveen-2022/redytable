"use client";
import React, { useState, useEffect } from "react";
import { useAuthStore } from "@/lib/stores/auth-store";
import ProtectedRoute from "@/components/auth/ProtectedRoute";
import Link from "next/link";

interface Restaurant {
  _id: string;
  name: string;
  restaurantAddress: string;
  phoneNumber: string;
  whatsappNumber: string;
  timing: string;
  isVerified: "pending" | "verified" | "rejected";
  isBlacklisted: boolean;
  rejectionReason?: string;
  createdAt: string;
  owner: {
    _id: string;
    name: string;
    phoneNumber: string;
  };
  fssaiPhotoSrc?: string;
  panCardPhotoSrc?: string;
}

function RestaurantsManagementPage() {
  const { user } = useAuthStore();
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState<
    "all" | "pending" | "verified" | "rejected" | "blacklisted"
  >("all");

  // Rejection modal state
  const [showRejectionModal, setShowRejectionModal] = useState(false);
  const [rejectionReason, setRejectionReason] = useState("");
  const [selectedRestaurantId, setSelectedRestaurantId] = useState<
    string | null
  >(null);
  const [selectedRestaurantName, setSelectedRestaurantName] = useState("");
  const [showSuccessMessage, setShowSuccessMessage] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");

  useEffect(() => {
    fetchRestaurants();
  }, []);

  const fetchRestaurants = async () => {
    try {
      const response = await fetch("/api/admin/restaurants");
      if (response.ok) {
        const data = await response.json();
        const restaurantsData =
          data.data?.restaurants || data.restaurants || [];
        setRestaurants(restaurantsData);
      }
    } catch (error) {
      console.error("Failed to fetch restaurants:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerificationUpdate = async (
    restaurantId: string,
    status: "verified" | "rejected",
    rejectionReason?: string
  ) => {
    try {
      const response = await fetch(
        `/api/admin/restaurants/${restaurantId}/verify`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            isVerified: status,
            rejectionReason:
              status === "rejected" ? rejectionReason : undefined,
          }),
        }
      );

      if (response.ok) {
        const result = await response.json();

        // Update the restaurant in the local state
        setRestaurants((prevRestaurants) =>
          prevRestaurants.map((restaurant) =>
            restaurant._id === restaurantId
              ? {
                  ...restaurant,
                  isVerified: status,
                  rejectionReason:
                    status === "rejected" ? rejectionReason : undefined,
                }
              : restaurant
          )
        );

        // Show success message
        setSuccessMessage(
          result.message || `Restaurant ${status} successfully`
        );
        setShowSuccessMessage(true);

        // Hide success message after 3 seconds
        setTimeout(() => {
          setShowSuccessMessage(false);
        }, 3000);
      } else {
        const errorData = await response.json();
        console.error("Failed to update restaurant:", errorData);
        // You could show an error message here if needed
      }
    } catch (error) {
      console.error("Failed to update restaurant verification status:", error);
    }
  };

  const handleBlacklistToggle = async (
    restaurantId: string,
    currentStatus: boolean
  ) => {
    try {
      const response = await fetch(
        `/api/admin/restaurants/${restaurantId}/blacklist`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            isBlacklisted: !currentStatus,
          }),
        }
      );

      if (response.ok) {
        // Update the restaurant in the local state
        setRestaurants((prevRestaurants) =>
          prevRestaurants.map((restaurant) =>
            restaurant._id === restaurantId
              ? { ...restaurant, isBlacklisted: !currentStatus }
              : restaurant
          )
        );
      }
    } catch (error) {
      console.error("Failed to update restaurant blacklist status:", error);
    }
  };

  const openRejectionModal = (restaurantId: string, restaurantName: string) => {
    setSelectedRestaurantId(restaurantId);
    setSelectedRestaurantName(restaurantName);
    setRejectionReason("");
    setShowRejectionModal(true);
  };

  const closeRejectionModal = () => {
    setShowRejectionModal(false);
    setSelectedRestaurantId(null);
    setSelectedRestaurantName("");
    setRejectionReason("");
  };

  const handleRejectRestaurant = async () => {
    if (!rejectionReason.trim()) {
      return; // Don't submit if reason is empty
    }

    if (selectedRestaurantId) {
      await handleVerificationUpdate(
        selectedRestaurantId,
        "rejected",
        rejectionReason.trim()
      );
      closeRejectionModal();
    }
  };

  const filteredRestaurants = restaurants.filter((restaurant) => {
    const matchesSearch =
      restaurant.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      restaurant.restaurantAddress
        .toLowerCase()
        .includes(searchTerm.toLowerCase()) ||
      restaurant.phoneNumber.includes(searchTerm) ||
      restaurant.owner.name.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesFilter =
      filterStatus === "all" ||
      (filterStatus === "pending" && restaurant.isVerified === "pending") ||
      (filterStatus === "verified" && restaurant.isVerified === "verified") ||
      (filterStatus === "rejected" && restaurant.isVerified === "rejected") ||
      (filterStatus === "blacklisted" && restaurant.isBlacklisted);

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
                <p className="mt-4 text-[#2e1a58]">Loading restaurants...</p>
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
                  Restaurants Management
                </h1>
                <p className="text-gray-600">
                  Manage all registered restaurants
                </p>
              </div>
              <Link
                href="/admin"
                className="bg-[#2e1a58] text-white px-4 py-2 rounded-md hover:bg-[#1a0f3a] transition-colors"
              >
                Back to Dashboard
              </Link>
            </div>
          </div>

          {/* Success Message */}
          {showSuccessMessage && (
            <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-md transition-all duration-300 ease-in-out">
              <div className="flex items-center">
                <svg
                  className="w-5 h-5 text-green-600 mr-2"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    fillRule="evenodd"
                    d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                    clipRule="evenodd"
                  />
                </svg>
                <p className="text-green-800 font-medium">{successMessage}</p>
              </div>
            </div>
          )}

          {/* Filters and Search */}
          <div className="bg-[#F4F3F8] rounded-lg p-6 text-[#2E1A58] shadow-lg border border-[#2e1a58] mb-6">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1">
                <input
                  type="text"
                  placeholder="Search by restaurant name, address, phone, or owner..."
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
                      e.target.value as
                        | "all"
                        | "pending"
                        | "verified"
                        | "rejected"
                        | "blacklisted"
                    )
                  }
                  className="px-4 py-2 border border-[#2e1a58] rounded-md bg-white focus:outline-none focus:ring-2 focus:ring-[#2e1a58]"
                >
                  <option value="all">All Restaurants</option>
                  <option value="pending">Pending Verification</option>
                  <option value="verified">Verified</option>
                  <option value="rejected">Rejected</option>
                  <option value="blacklisted">Blacklisted</option>
                </select>
              </div>
            </div>
          </div>

          {/* Restaurants Table */}
          <div className="bg-[#F4F3F8] rounded-lg text-[#2E1A58] shadow-lg border border-[#2e1a58] overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-[#2e1a58]">
                <thead className="bg-[#2e1a58]">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-white uppercase tracking-wider">
                      Restaurant
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-white uppercase tracking-wider">
                      Owner
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-white uppercase tracking-wider">
                      Contact
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-white uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-white uppercase tracking-wider">
                      Documents
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-white uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-[#F4F3F8] divide-y divide-[#2e1a58]">
                  {filteredRestaurants.map((restaurant) => (
                    <tr
                      key={restaurant._id}
                      className="hover:bg-white hover:bg-opacity-50"
                    >
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="flex-shrink-0 h-10 w-10">
                            <div className="h-10 w-10 rounded-full bg-[#2e1a58] flex items-center justify-center">
                              <span className="text-white font-medium text-sm">
                                {restaurant.name.charAt(0).toUpperCase()}
                              </span>
                            </div>
                          </div>
                          <div className="ml-4">
                            <div className="text-sm font-medium text-[#2e1a58]">
                              {restaurant.name}
                            </div>
                            <div className="text-sm text-gray-600">
                              {restaurant.restaurantAddress}
                            </div>
                            <div className="text-xs text-gray-500">
                              Timing: {restaurant.timing}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-[#2e1a58]">
                          {restaurant.owner.name}
                        </div>
                        <div className="text-sm text-gray-600">
                          {restaurant.owner.phoneNumber}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-[#2e1a58]">
                          Phone: {restaurant.phoneNumber}
                        </div>
                        <div className="text-sm text-gray-600">
                          WhatsApp: {restaurant.whatsappNumber}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="space-y-1">
                          <span
                            className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                              restaurant.isVerified === "verified"
                                ? "bg-green-100 text-green-800"
                                : restaurant.isVerified === "rejected"
                                ? "bg-red-100 text-red-800"
                                : "bg-yellow-100 text-yellow-800"
                            }`}
                          >
                            {restaurant.isVerified === "verified"
                              ? "Verified"
                              : restaurant.isVerified === "rejected"
                              ? "Rejected"
                              : "Pending"}
                          </span>
                          {restaurant.isBlacklisted && (
                            <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-red-100 text-red-800">
                              Blacklisted
                            </span>
                          )}
                        </div>
                        {restaurant.rejectionReason && (
                          <div className="text-xs text-red-600 mt-1">
                            Reason: {restaurant.rejectionReason}
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex space-x-2">
                          {restaurant.fssaiPhotoSrc && (
                            <a
                              href={restaurant.fssaiPhotoSrc}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-[#2e1a58] hover:text-[#1a0f3a] text-xs underline"
                            >
                              FSSAI
                            </a>
                          )}
                          {restaurant.panCardPhotoSrc && (
                            <a
                              href={restaurant.panCardPhotoSrc}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-[#2e1a58] hover:text-[#1a0f3a] text-xs underline"
                            >
                              PAN Card
                            </a>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex flex-col space-y-1">
                          {restaurant.isVerified === "pending" && (
                            <>
                              <button
                                onClick={() =>
                                  handleVerificationUpdate(
                                    restaurant._id,
                                    "verified"
                                  )
                                }
                                className="px-2 py-1 bg-green-600 text-white rounded text-xs hover:bg-green-700 transition-colors"
                              >
                                Verify
                              </button>
                              <button
                                onClick={() =>
                                  openRejectionModal(
                                    restaurant._id,
                                    restaurant.name
                                  )
                                }
                                className="px-2 py-1 bg-red-600 text-white rounded text-xs hover:bg-red-700 transition-colors"
                              >
                                Reject
                              </button>
                            </>
                          )}
                          <button
                            onClick={() =>
                              handleBlacklistToggle(
                                restaurant._id,
                                restaurant.isBlacklisted
                              )
                            }
                            className={`px-2 py-1 rounded text-xs font-medium transition-colors ${
                              restaurant.isBlacklisted
                                ? "bg-green-600 text-white hover:bg-green-700"
                                : "bg-red-600 text-white hover:bg-red-700"
                            }`}
                          >
                            {restaurant.isBlacklisted
                              ? "Unblacklist"
                              : "Blacklist"}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Empty State */}
          {filteredRestaurants.length === 0 && (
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
                  d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
                />
              </svg>
              <h3 className="mt-2 text-sm font-medium text-[#2e1a58]">
                No restaurants found
              </h3>
              <p className="mt-1 text-sm text-gray-600">
                {searchTerm || filterStatus !== "all"
                  ? "Try adjusting your search or filter criteria."
                  : "No restaurants have been registered yet."}
              </p>
            </div>
          )}

          {/* Rejection Modal */}
          {showRejectionModal && (
            <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
              <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-[#2e1a58]">
                    Reject Restaurant
                  </h3>
                  <button
                    onClick={closeRejectionModal}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <svg
                      className="w-6 h-6"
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
                  </button>
                </div>

                <div className="mb-4">
                  <p className="text-sm text-gray-600 mb-2">
                    Rejecting:{" "}
                    <span className="font-medium text-[#2e1a58]">
                      {selectedRestaurantName}
                    </span>
                  </p>
                  <label className="block text-sm font-medium text-[#2e1a58] mb-2">
                    Rejection Reason *
                  </label>
                  <textarea
                    value={rejectionReason}
                    onChange={(e) => setRejectionReason(e.target.value)}
                    placeholder="Please provide a reason for rejection..."
                    className="w-full px-3 py-2 border border-[#2e1a58] rounded-md focus:outline-none focus:ring-2 focus:ring-[#2e1a58] resize-none"
                    rows={4}
                    required
                  />
                </div>

                <div className="flex justify-end space-x-3">
                  <button
                    onClick={closeRejectionModal}
                    className="px-4 py-2 text-[#2e1a58] border border-[#2e1a58] rounded-md hover:bg-[#2e1a58] hover:text-white transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleRejectRestaurant}
                    disabled={!rejectionReason.trim()}
                    className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
                  >
                    Reject Restaurant
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </ProtectedRoute>
  );
}

export default RestaurantsManagementPage;
