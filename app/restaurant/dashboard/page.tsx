"use client";
import React, { useState } from "react";

function DashboardPage() {
  const [profileData, setProfileData] = useState({
    name: "",
    restaurantAddress: "",
    timing: "",
    restaurantName: "",
    whatsappNo: "",
    phoneNo: "",
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setProfileData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="bg-[#F4F3F8] rounded-lg p-8 text-[#2E1A58] shadow-lg">
          {/* Profile Details Section */}
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-[#2e1a58] mb-6">
              Profile Details
            </h2>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Left Column */}
              <div className="space-y-4">
                <div>
                  <label className="block text-[#2e1a58] font-medium mb-2">
                    Name
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={profileData.name}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-[#2e1a58] rounded-md bg-white focus:outline-none focus:ring-2 focus:ring-[#2e1a58]"
                  />
                </div>

                <div>
                  <label className="block text-[#2e1a58] font-medium mb-2">
                    Restaurant address
                  </label>
                  <input
                    type="text"
                    name="restaurantAddress"
                    value={profileData.restaurantAddress}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-[#2e1a58] rounded-md bg-white focus:outline-none focus:ring-2 focus:ring-[#2e1a58]"
                  />
                </div>

                <div>
                  <label className="block text-[#2e1a58] font-medium mb-2">
                    Timing
                  </label>
                  <input
                    type="text"
                    name="timing"
                    value={profileData.timing}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-[#2e1a58] rounded-md bg-white focus:outline-none focus:ring-2 focus:ring-[#2e1a58]"
                  />
                </div>
              </div>

              {/* Right Column */}
              <div className="space-y-4">
                <div>
                  <label className="block text-[#2e1a58] font-medium mb-2">
                    Restaurant name
                  </label>
                  <input
                    type="text"
                    name="restaurantName"
                    value={profileData.restaurantName}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-[#2e1a58] rounded-md bg-white focus:outline-none focus:ring-2 focus:ring-[#2e1a58]"
                  />
                </div>

                <div>
                  <label className="block text-[#2e1a58] font-medium mb-2">
                    Whatsapp no.
                  </label>
                  <input
                    type="tel"
                    name="whatsappNo"
                    value={profileData.whatsappNo}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-[#2e1a58] rounded-md bg-white focus:outline-none focus:ring-2 focus:ring-[#2e1a58]"
                  />
                </div>

                <div>
                  <label className="block text-[#2e1a58] font-medium mb-2">
                    Phone No.
                  </label>
                  <input
                    type="tel"
                    name="phoneNo"
                    value={profileData.phoneNo}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-[#2e1a58] rounded-md bg-white focus:outline-none focus:ring-2 focus:ring-[#2e1a58]"
                  />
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
                    ₹1500
                  </div>
                  <div className="text-sm text-gray-600">15 orders</div>
                </div>

                {/* This Week */}
                <div className="text-center p-4 bg-gray-50 rounded-lg">
                  <h4 className="text-[#2e1a58] font-semibold mb-2">
                    This Week
                  </h4>
                  <div className="text-2xl font-bold text-[#2e1a58] mb-1">
                    ₹4500
                  </div>
                  <div className="text-sm text-gray-600">55 orders</div>
                </div>

                {/* This Month */}
                <div className="text-center p-4 bg-gray-50 rounded-lg">
                  <h4 className="text-[#2e1a58] font-semibold mb-2">
                    This Month
                  </h4>
                  <div className="text-2xl font-bold text-[#2e1a58] mb-1">
                    ₹12000
                  </div>
                  <div className="text-sm text-gray-600">150 orders</div>
                </div>
              </div>
            </div>
          </div>

          {/* Logout Button */}
          <div className="flex justify-end">
            <button className="bg-[#2e1a58] text-white px-6 py-3 rounded-md font-medium hover:bg-[#1a0f3a] transition-colors">
              Log Out
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default DashboardPage;
