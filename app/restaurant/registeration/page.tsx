"use client";
import React, { useState } from "react";

function RequirementsPage() {
  const [formData, setFormData] = useState({
    restaurantName: "",
    restaurantAddress: "",
    phoneNo: "",
    restaurantTiming: "",
    ownerName: "",
    whatsappNo: "",
    ownerAddress: "",
    accountHolderName: "",
    accountNumber: "",
    ifscCode: "",
    fssaiPhoto: null,
    panCard: null,
  });

  const [filePreviews, setFilePreviews] = useState({
    fssaiPhoto: null,
    panCard: null,
  });

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, files } = e.target;
    if (files && files[0]) {
      const file = files[0];
      console.log("File selected:", file.name, file.type, file.size);

      setFormData((prev) => ({
        ...prev,
        [name]: file,
      }));

      // Create preview URL
      const previewUrl = URL.createObjectURL(file);
      console.log("Preview URL created:", previewUrl);
      setFilePreviews((prev) => ({
        ...prev,
        [name]: previewUrl,
      }));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    console.log("Form submitted:", formData);
  };

  // Cleanup preview URLs when component unmounts
  React.useEffect(() => {
    return () => {
      Object.values(filePreviews).forEach((url) => {
        if (url) URL.revokeObjectURL(url);
      });
    };
  }, []);

  const renderFileUpload = (
    name: string,
    label: string,
    accept: string = "image/*"
  ) => {
    const hasFile = filePreviews[name as keyof typeof filePreviews];
    console.log(`Rendering ${name}, hasFile:`, hasFile);

    return (
      <div className="flex-1">
        <label className="block text-[#2e1a58] font-medium mb-2">{label}</label>
        <div className="relative">
          <input
            type="file"
            name={name}
            onChange={handleFileChange}
            accept={accept}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            id={name}
          />
          <label
            htmlFor={name}
            className={`flex items-center justify-center w-full aspect-[3/2.61] border-2 border-dashed border-[#2e1a58] rounded-lg bg-white hover:bg-gray-50 transition-colors cursor-pointer overflow-hidden ${
              hasFile ? "" : "px-6 py-4"
            }`}
          >
            {hasFile ? (
              <div className="w-full h-full relative bg-gray-100">
                <img
                  src={hasFile}
                  alt={`Preview of ${label}`}
                  className="w-full h-full object-cover rounded"
                  onLoad={() =>
                    console.log(`Image loaded successfully for ${name}`)
                  }
                  onError={(e) => {
                    console.error("Image failed to load:", hasFile);
                    e.currentTarget.style.display = "none";
                  }}
                />
                {/* Simple hover overlay without black background */}
                <div className="absolute inset-0 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity duration-200 bg-white bg-opacity-50">
                  <div className="text-center">
                    <svg
                      className="mx-auto h-6 w-6 mb-1 text-[#2e1a58]"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                      />
                    </svg>
                    <span className="text-sm font-medium text-[#2e1a58]">
                      Change {label}
                    </span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center">
                <svg
                  className="mx-auto h-6 w-6 text-[#2e1a58] mb-1"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                  />
                </svg>
                <span className="text-[#2e1a58] font-medium text-sm">
                  Upload {label}
                </span>
                <p className="text-xs text-gray-500 mt-1">Click to browse</p>
              </div>
            )}
          </label>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-center text-[#2e1a58] mb-8">
          Fill the form step by step
        </h1>

        <form
          onSubmit={handleSubmit}
          className="bg-[#F4F3F8] rounded-lg p-8 text-[2E1A58]"
          style={{
            filter: "drop-shadow(0px 4px 4px rgba(46, 26, 88, 0.35))",
          }}
        >
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Left Column */}
            <div className="space-y-6">
              {/* Restaurant Information */}
              <div className="space-y-4">
                <div>
                  <label className="block text-[#2e1a58] font-medium mb-2">
                    Restaurant Name
                  </label>
                  <input
                    type="text"
                    name="restaurantName"
                    value={formData.restaurantName}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-[#2e1a58] rounded-md bg-white focus:outline-none focus:ring-2 focus:ring-[#2e1a58]"
                  />
                </div>

                <div>
                  <label className="block text-[#2e1a58] font-medium mb-2">
                    Restaurant Address
                  </label>
                  <textarea
                    name="restaurantAddress"
                    value={formData.restaurantAddress}
                    onChange={handleInputChange}
                    rows={3}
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
                    value={formData.phoneNo}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-[#2e1a58] rounded-md bg-white focus:outline-none focus:ring-2 focus:ring-[#2e1a58]"
                  />
                </div>

                <div>
                  <label className="block text-[#2e1a58] font-medium mb-2">
                    Restaurant timing
                  </label>
                  <input
                    type="text"
                    name="restaurantTiming"
                    value={formData.restaurantTiming}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-[#2e1a58] rounded-md bg-white focus:outline-none focus:ring-2 focus:ring-[#2e1a58]"
                  />
                </div>
              </div>

              {/* Bank Details */}
              <div className="space-y-4">
                <h2 className="text-xl font-bold text-[#2e1a58]">
                  Bank Details
                </h2>

                <div>
                  <label className="block text-[#2e1a58] font-medium mb-2">
                    Account Holder Name
                  </label>
                  <input
                    type="text"
                    name="accountHolderName"
                    value={formData.accountHolderName}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-[#2e1a58] rounded-md bg-white focus:outline-none focus:ring-2 focus:ring-[#2e1a58]"
                  />
                </div>

                <div className="flex flex-col lg:flex-row gap-4">
                  <div className="flex-1">
                    <label className="block text-[#2e1a58] font-medium mb-2">
                      Account Number
                    </label>
                    <input
                      type="text"
                      name="accountNumber"
                      value={formData.accountNumber}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-[#2e1a58] rounded-md bg-white focus:outline-none focus:ring-2 focus:ring-[#2e1a58]"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column */}
            <div className="space-y-6">
              {/* Owner Information */}
              <div className="space-y-4">
                <div>
                  <label className="block text-[#2e1a58] font-medium mb-2">
                    Owner Name
                  </label>
                  <input
                    type="text"
                    name="ownerName"
                    value={formData.ownerName}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-[#2e1a58] rounded-md bg-white focus:outline-none focus:ring-2 focus:ring-[#2e1a58]"
                  />
                </div>

                <div>
                  <label className="block text-[#2e1a58] font-medium mb-2">
                    Whatsapp No.
                  </label>
                  <input
                    type="tel"
                    name="whatsappNo"
                    value={formData.whatsappNo}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-[#2e1a58] rounded-md bg-white focus:outline-none focus:ring-2 focus:ring-[#2e1a58]"
                  />
                </div>

                <div>
                  <label className="block text-[#2e1a58] font-medium mb-2">
                    Owner Address
                  </label>
                  <textarea
                    name="ownerAddress"
                    value={formData.ownerAddress}
                    onChange={handleInputChange}
                    rows={3}
                    className="w-full px-3 py-2 border border-[#2e1a58] rounded-md bg-white focus:outline-none focus:ring-2 focus:ring-[#2e1a58]"
                  />
                </div>
              </div>

              {/* Document Uploads */}
              <div className="flex gap-4">
                {renderFileUpload("fssaiPhoto", "FSSAI Photo")}
                {renderFileUpload("panCard", "PAN Card")}
              </div>

              {/* IFSC Code - Last item in right column */}
              <div>
                <label className="block text-[#2e1a58] font-medium mb-2">
                  IFSC Code
                </label>
                <input
                  type="text"
                  name="ifscCode"
                  value={formData.ifscCode}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-[#2e1a58] rounded-md bg-white focus:outline-none focus:ring-2 focus:ring-[#2e1a58]"
                />
              </div>
            </div>
          </div>

          {/* Submit Button */}
          <div className="mt-10 text-center">
            <button
              type="submit"
              className="bg-[#2e1a58] text-white px-8 py-3 rounded-md font-medium hover:bg-[#1a0f3a] transition-colors"
            >
              Submit
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default RequirementsPage;
