"use client";
import React, { useState, useEffect } from "react";
import {
  useCreateRestaurant,
  useRestaurant,
  useUpdateRestaurant,
} from "@/hooks/useRestaurant";
import { useAuthStore } from "@/lib/stores/auth-store";
import ProtectedRoute from "@/components/auth/ProtectedRoute";

function RequirementsPage() {
  const { user } = useAuthStore();
  const createRestaurant = useCreateRestaurant();
  const updateRestaurant = useUpdateRestaurant();

  // Check if we're in edit mode
  const [isEditMode, setIsEditMode] = useState(false);
  const [restaurantId, setRestaurantId] = useState<string | null>(null);

  // Fetch existing restaurant data if in edit mode
  const { data: existingRestaurantData } = useRestaurant(user?._id);

  const [formData, setFormData] = useState({
    name: "", // restaurantName -> name
    restaurantAddress: "",
    phoneNumber: "", // phoneNo -> phoneNumber
    timing: "", // restaurantTiming -> timing
    ownerName: "", // This will be mapped to owner
    whatsappNumber: "", // whatsappNo -> whatsappNumber
    ownerAddress: "",
    bankDetails: {
      accountName: "", // accountHolderName -> accountName
      accountNumber: "",
      ifscCode: "",
    },
    fssaiPhoto: null,
    panCardPhoto: null,
  });

  const [filePreviews, setFilePreviews] = useState({
    fssaiPhoto: null,
    panCardPhoto: null,
  });

  // Separate timing state for better UX
  const [timingData, setTimingData] = useState({
    openingTime: "",
    closingTime: "",
  });

  // Validation errors state
  const [validationErrors, setValidationErrors] = useState<{
    [key: string]: string[];
  }>({});

  // Success message state
  const [showSuccessMessage, setShowSuccessMessage] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");

  // Check for edit mode on component mount
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const mode = urlParams.get("mode");
    setIsEditMode(mode === "edit");
  }, []);

  // Load existing data if in edit mode
  useEffect(() => {
    if (isEditMode && existingRestaurantData?.data) {
      const restaurant = existingRestaurantData.data;
      setRestaurantId(restaurant._id);

      console.log(
        "🔍 Registration Edit Mode: Loading existing data:",
        restaurant
      );

      // Parse timing string to extract opening and closing times
      let openingTime = "";
      let closingTime = "";
      if (restaurant.timing) {
        console.log("🔍 Parsing timing string:", restaurant.timing);
        const timingParts = restaurant.timing.split(" - ");
        console.log("🔍 Timing parts:", timingParts);
        if (timingParts.length === 2) {
          openingTime = timingParts[0].trim();
          closingTime = timingParts[1].trim();
          console.log(
            "🔍 Parsed timing - Opening:",
            openingTime,
            "Closing:",
            closingTime
          );
        }
      }

      setFormData({
        name: restaurant.name || "",
        restaurantAddress: restaurant.restaurantAddress || "",
        phoneNumber: restaurant.phoneNumber || "",
        timing: restaurant.timing || "",
        ownerName: restaurant.owner.name || "",
        whatsappNumber: restaurant.whatsappNumber || "",
        ownerAddress: restaurant.ownerAddress || "",
        bankDetails: {
          accountName: restaurant.bankDetails?.accountName || "",
          accountNumber: restaurant.bankDetails?.accountNumber || "",
          ifscCode: restaurant.bankDetails?.ifscCode || "",
        },
        fssaiPhoto: null, // We don't load existing files in edit mode
        panCardPhoto: null,
      });

      setTimingData({
        openingTime,
        closingTime,
      });

      // Set file previews if they exist
      if (restaurant.fssaiPhotoSrc) {
        setFilePreviews((prev) => ({
          ...prev,
          fssaiPhoto: restaurant.fssaiPhotoSrc,
        }));
      }
      if (restaurant.panCardPhotoSrc) {
        setFilePreviews((prev) => ({
          ...prev,
          panCardPhoto: restaurant.panCardPhotoSrc,
        }));
      }
    }
  }, [isEditMode, existingRestaurantData]);

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;

    // Clear validation errors for this field when user starts typing
    if (validationErrors[name]) {
      setValidationErrors((prev) => ({
        ...prev,
        [name]: [],
      }));
    }

    // Handle nested bank details
    if (name.startsWith("bankDetails.")) {
      const fieldName = name.split(".")[1];
      setFormData((prev) => ({
        ...prev,
        bankDetails: {
          ...prev.bankDetails,
          [fieldName]: value,
        },
      }));
    } else {
      setFormData((prev) => ({
        ...prev,
        [name]: value,
      }));
    }
  };

  const handleTimingChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setTimingData((prev) => ({
      ...prev,
      [name]: value,
    }));

    // Auto-format the timing string
    const otherTime =
      name === "openingTime" ? timingData.closingTime : timingData.openingTime;
    const currentTime = value;

    if (currentTime && otherTime) {
      const formattedTiming = `${currentTime} - ${otherTime}`;
      setFormData((prev) => ({
        ...prev,
        timing: formattedTiming,
      }));
    } else if (currentTime) {
      setFormData((prev) => ({
        ...prev,
        timing: currentTime,
      }));
    }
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

  const validateForm = () => {
    const errors: { [key: string]: string[] } = {};

    if (!formData.name) errors.name = ["Restaurant Name is required"];
    if (!formData.restaurantAddress)
      errors.restaurantAddress = ["Restaurant Address is required"];
    if (!formData.phoneNumber)
      errors.phoneNumber = ["Phone Number is required"];
    if (!timingData.openingTime)
      errors.openingTime = ["Opening Time is required"];
    if (!timingData.closingTime)
      errors.closingTime = ["Closing Time is required"];
    if (!formData.ownerName) errors.ownerName = ["Owner Name is required"];
    if (!formData.whatsappNumber)
      errors.whatsappNumber = ["WhatsApp Number is required"];
    if (!formData.ownerAddress)
      errors.ownerAddress = ["Owner Address is required"];

    // Photo validation - only require new photos if not in edit mode or if no existing photos
    if (!isEditMode) {
      // In create mode, photos are always required
      if (!formData.fssaiPhoto) errors.fssaiPhoto = ["FSSAI Photo is required"];
      if (!formData.panCardPhoto)
        errors.panCardPhoto = ["PAN Card Photo is required"];
    } else {
      // In edit mode, photos are only required if no existing photos are available
      const hasExistingFssai = existingRestaurantData?.data?.fssaiPhotoSrc;
      const hasExistingPanCard = existingRestaurantData?.data?.panCardPhotoSrc;

      if (!formData.fssaiPhoto && !hasExistingFssai) {
        errors.fssaiPhoto = ["FSSAI Photo is required"];
      }
      if (!formData.panCardPhoto && !hasExistingPanCard) {
        errors.panCardPhoto = ["PAN Card Photo is required"];
      }
    }

    // Validate bank details separately
    if (!formData.bankDetails.accountName)
      errors["bankDetails.accountName"] = ["Account Holder Name is required"];
    if (!formData.bankDetails.accountNumber)
      errors["bankDetails.accountNumber"] = ["Account Number is required"];
    if (!formData.bankDetails.ifscCode)
      errors["bankDetails.ifscCode"] = ["IFSC Code is required"];

    // Format validation
    if (formData.phoneNumber && !/^[0-9]{10}$/.test(formData.phoneNumber)) {
      errors.phoneNumber = [
        ...(errors.phoneNumber || []),
        "Phone number must be exactly 10 digits",
      ];
    }

    if (
      formData.whatsappNumber &&
      !/^[0-9]{10}$/.test(formData.whatsappNumber)
    ) {
      errors.whatsappNumber = [
        ...(errors.whatsappNumber || []),
        "WhatsApp number must be exactly 10 digits",
      ];
    }

    if (
      timingData.openingTime &&
      timingData.closingTime &&
      timingData.openingTime >= timingData.closingTime
    ) {
      errors.closingTime = [
        ...(errors.closingTime || []),
        "Closing time must be after opening time",
      ];
    }

    if (
      formData.bankDetails.ifscCode &&
      !/^[A-Z]{4}0[A-Z0-9]{6}$/.test(formData.bankDetails.ifscCode)
    ) {
      errors["bankDetails.ifscCode"] = [
        ...(errors["bankDetails.ifscCode"] || []),
        "IFSC code must be exactly 11 characters in format: AAAA0XXXXXX",
      ];
    }

    if (
      formData.bankDetails.accountNumber &&
      !/^[0-9]{8,20}$/.test(formData.bankDetails.accountNumber)
    ) {
      errors["bankDetails.accountNumber"] = [
        ...(errors["bankDetails.accountNumber"] || []),
        "Account number must be 8-20 digits",
      ];
    }

    if (formData.restaurantAddress && formData.restaurantAddress.length < 10) {
      errors.restaurantAddress = [
        ...(errors.restaurantAddress || []),
        "Restaurant address must be at least 10 characters",
      ];
    }

    if (formData.ownerAddress && formData.ownerAddress.length < 10) {
      errors.ownerAddress = [
        ...(errors.ownerAddress || []),
        "Owner address must be at least 10 characters",
      ];
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!user) {
      setValidationErrors({
        general: ["Please login to register a restaurant"],
      });
      return;
    }

    // Validate form
    if (!validateForm()) {
      return;
    }

    try {
      // Create FormData for file upload
      const submitFormData = new FormData();

      // Add all form fields
      submitFormData.append("name", formData.name);
      submitFormData.append("restaurantAddress", formData.restaurantAddress);
      submitFormData.append("phoneNumber", formData.phoneNumber);
      submitFormData.append("timing", formData.timing);
      submitFormData.append("ownerName", formData.ownerName);
      submitFormData.append("whatsappNumber", formData.whatsappNumber);
      submitFormData.append("ownerAddress", formData.ownerAddress);

      // Add bank details as nested object
      submitFormData.append(
        "bankDetails[accountName]",
        formData.bankDetails.accountName
      );
      submitFormData.append(
        "bankDetails[accountNumber]",
        formData.bankDetails.accountNumber
      );
      submitFormData.append(
        "bankDetails[ifscCode]",
        formData.bankDetails.ifscCode
      );

      // Add files only if they are new (not in edit mode or if new files are selected)
      if (formData.fssaiPhoto) {
        submitFormData.append("fssaiPhoto", formData.fssaiPhoto);
      }
      if (formData.panCardPhoto) {
        submitFormData.append("panCardPhoto", formData.panCardPhoto);
      }

      if (isEditMode && restaurantId) {
        // Update existing restaurant
        const hasNewFiles = formData.fssaiPhoto || formData.panCardPhoto;

        console.log("🔄 Update mode - hasNewFiles:", hasNewFiles);
        console.log("🔄 FSSAI Photo:", formData.fssaiPhoto);
        console.log("🔄 PAN Card Photo:", formData.panCardPhoto);

        if (hasNewFiles) {
          // If new files are present, send FormData
          console.log("📁 Sending FormData with files");
          await updateRestaurant.mutateAsync({
            restaurantId: restaurantId,
            data: {}, // Empty data object since we're sending FormData
            files: submitFormData,
          });
        } else {
          // If no new files, send JSON data
          console.log("📝 Sending JSON data without files");
          await updateRestaurant.mutateAsync({
            restaurantId: restaurantId,
            data: {
              name: formData.name,
              restaurantAddress: formData.restaurantAddress,
              phoneNumber: formData.phoneNumber,
              timing: formData.timing,
              ownerName: formData.ownerName,
              whatsappNumber: formData.whatsappNumber,
              ownerAddress: formData.ownerAddress,
              bankDetails: formData.bankDetails,
            },
          });
        }
        setSuccessMessage(
          "Restaurant updated successfully! Your application has been resubmitted for verification."
        );
        setShowSuccessMessage(true);
        setTimeout(() => {
          setShowSuccessMessage(false);
          // Redirect to dashboard after showing success message
          window.location.href = "/restaurant/dashboard";
        }, 3000);
      } else {
        // Create new restaurant
        await createRestaurant.mutateAsync(submitFormData);
        setSuccessMessage("Restaurant registered successfully!");
        setShowSuccessMessage(true);
        setTimeout(() => {
          setShowSuccessMessage(false);
          // Redirect to dashboard after showing success message
          window.location.href = "/restaurant/dashboard";
        }, 2000);
      }
    } catch (error: any) {
      console.error("Failed to create/update restaurant:", error);
      setValidationErrors({
        general: [
          error.message ||
            "Failed to create/update restaurant. Please try again.",
        ],
      });
    }
  };

  // Cleanup preview URLs when component unmounts
  React.useEffect(() => {
    return () => {
      Object.values(filePreviews).forEach((url) => {
        if (url) URL.revokeObjectURL(url);
      });
    };
  }, []);

  // Helper function to get field errors
  const getFieldErrors = (fieldName: string): string[] => {
    return validationErrors[fieldName] || [];
  };

  // Helper function to check if field has errors
  const hasFieldErrors = (fieldName: string): boolean => {
    return getFieldErrors(fieldName).length > 0;
  };

  // Helper function to get field CSS classes
  const getFieldClasses = (fieldName: string, baseClasses: string): string => {
    return `${baseClasses} ${
      hasFieldErrors(fieldName) ? "border-red-500 focus:ring-red-500" : ""
    }`;
  };

  const renderFileUpload = (
    name: string,
    label: string,
    accept: string = "image/*"
  ) => {
    const hasFile = filePreviews[name as keyof typeof filePreviews];
    const hasExistingFile =
      isEditMode && existingRestaurantData?.data?.[`${name}Src`];
    console.log(
      `Rendering ${name}, hasFile:`,
      hasFile,
      "hasExistingFile:",
      hasExistingFile
    );

    return (
      <div className="flex-1">
        <label className="block text-[#2e1a58] font-medium mb-2">
          {label}{" "}
          {isEditMode && hasExistingFile && "(Optional - Replace existing)"}
        </label>
        <div className="relative">
          <input
            type="file"
            name={name}
            onChange={handleFileChange}
            accept={accept}
            disabled={isSubmitting}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
            id={name}
          />
          <label
            htmlFor={name}
            className={`flex items-center justify-center w-full aspect-[3/2.61] border-2 border-dashed border-[#2e1a58] rounded-lg bg-white hover:bg-gray-50 transition-colors cursor-pointer overflow-hidden ${
              hasFile ? "" : "px-6 py-4"
            } ${isSubmitting ? "opacity-50 cursor-not-allowed" : ""}`}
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
                  {isEditMode && hasExistingFile
                    ? `Replace ${label}`
                    : `Upload ${label}`}
                </span>
                <p className="text-xs text-gray-500 mt-1">
                  {isEditMode && hasExistingFile
                    ? "Click to replace existing file"
                    : "Click to browse"}
                </p>
              </div>
            )}
          </label>
        </div>
      </div>
    );
  };

  // Helper function to check if form is being submitted
  const isSubmitting = createRestaurant.isPending || updateRestaurant.isPending;

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-gray-50 py-8 px-4">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-3xl font-bold text-center text-[#2e1a58] mb-8">
            {isEditMode
              ? "Edit Restaurant Details"
              : "Fill the form step by step"}
          </h1>

          <form
            onSubmit={handleSubmit}
            className="bg-[#F4F3F8] rounded-lg p-8 text-[2E1A58]"
            style={{
              filter: "drop-shadow(0px 4px 4px rgba(46, 26, 88, 0.35))",
            }}
          >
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

            {/* General Error Summary */}
            {validationErrors.general &&
              validationErrors.general.length > 0 && (
                <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-md">
                  <h3 className="text-red-800 font-medium mb-2">
                    Please fix the following errors:
                  </h3>
                  <ul className="text-red-700 text-sm space-y-1">
                    {validationErrors.general.map((error, index) => (
                      <li key={index}>• {error}</li>
                    ))}
                  </ul>
                </div>
              )}

            {/* Validation Error Summary */}
            {Object.keys(validationErrors).some(
              (key) => key !== "general" && validationErrors[key].length > 0
            ) && (
              <div className="mb-6 p-4 bg-yellow-50 border border-yellow-200 rounded-md">
                <h3 className="text-yellow-800 font-medium mb-2">
                  Please fix the following validation errors:
                </h3>
                <ul className="text-yellow-700 text-sm space-y-1">
                  {Object.entries(validationErrors).map(([field, errors]) => {
                    if (field === "general") return null;
                    return errors.map((error, index) => (
                      <li key={`${field}-${index}`}>• {error}</li>
                    ));
                  })}
                </ul>
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Left Column */}
              <div className="space-y-6">
                {/* Restaurant Information */}
                <div className="space-y-4">
                  <div>
                    <label className="block text-[#2e1a58] font-medium mb-2">
                      Restaurant Name *
                    </label>
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      required
                      disabled={isSubmitting}
                      className={getFieldClasses(
                        "name",
                        "w-full px-3 py-2 border rounded-md bg-white focus:outline-none focus:ring-2 disabled:bg-gray-100 disabled:cursor-not-allowed"
                      )}
                    />
                    {hasFieldErrors("name") && (
                      <div className="mt-1 text-red-600 text-sm">
                        {getFieldErrors("name").map((error, index) => (
                          <p key={index}>• {error}</p>
                        ))}
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="block text-[#2e1a58] font-medium mb-2">
                      Restaurant Address *
                    </label>
                    <textarea
                      name="restaurantAddress"
                      value={formData.restaurantAddress}
                      onChange={handleInputChange}
                      required
                      rows={3}
                      disabled={isSubmitting}
                      className={getFieldClasses(
                        "restaurantAddress",
                        "w-full px-3 py-2 border rounded-md bg-white focus:outline-none focus:ring-2 disabled:bg-gray-100 disabled:cursor-not-allowed"
                      )}
                    />
                    {hasFieldErrors("restaurantAddress") && (
                      <div className="mt-1 text-red-600 text-sm">
                        {getFieldErrors("restaurantAddress").map(
                          (error, index) => (
                            <p key={index}>• {error}</p>
                          )
                        )}
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="block text-[#2e1a58] font-medium mb-2">
                      Phone No. *
                    </label>
                    <input
                      type="tel"
                      name="phoneNumber"
                      value={formData.phoneNumber}
                      onChange={handleInputChange}
                      required
                      placeholder="10 digits (e.g., 9876543210)"
                      maxLength={10}
                      disabled={isSubmitting}
                      className={getFieldClasses(
                        "phoneNumber",
                        "w-full px-3 py-2 border rounded-md bg-white focus:outline-none focus:ring-2 disabled:bg-gray-100 disabled:cursor-not-allowed"
                      )}
                    />
                    {hasFieldErrors("phoneNumber") && (
                      <div className="mt-1 text-red-600 text-sm">
                        {getFieldErrors("phoneNumber").map((error, index) => (
                          <p key={index}>• {error}</p>
                        ))}
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="block text-[#2e1a58] font-medium mb-2">
                      Restaurant timing *
                    </label>
                    <p className="text-sm text-gray-600 mb-2">
                      Select your restaurant's opening and closing times
                    </p>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[#2e1a58] text-sm mb-1">
                          Opening Time
                        </label>
                        <input
                          type="time"
                          name="openingTime"
                          value={timingData.openingTime}
                          onChange={handleTimingChange}
                          required
                          disabled={isSubmitting}
                          className={getFieldClasses(
                            "openingTime",
                            "w-full px-3 py-2 border rounded-md bg-white focus:outline-none focus:ring-2 disabled:bg-gray-100 disabled:cursor-not-allowed"
                          )}
                        />
                        {hasFieldErrors("openingTime") && (
                          <div className="mt-1 text-red-600 text-sm">
                            {getFieldErrors("openingTime").map(
                              (error, index) => (
                                <p key={index}>• {error}</p>
                              )
                            )}
                          </div>
                        )}
                      </div>
                      <div>
                        <label className="block text-[#2e1a58] text-sm mb-1">
                          Closing Time
                        </label>
                        <input
                          type="time"
                          name="closingTime"
                          value={timingData.closingTime}
                          onChange={handleTimingChange}
                          required
                          disabled={isSubmitting}
                          className={getFieldClasses(
                            "closingTime",
                            "w-full px-3 py-2 border rounded-md bg-white focus:outline-none focus:ring-2 disabled:bg-gray-100 disabled:cursor-not-allowed"
                          )}
                        />
                        {hasFieldErrors("closingTime") && (
                          <div className="mt-1 text-red-600 text-sm">
                            {getFieldErrors("closingTime").map(
                              (error, index) => (
                                <p key={index}>• {error}</p>
                              )
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                    {formData.timing && (
                      <p className="text-sm text-gray-600 mt-1">
                        <span className="font-medium">Formatted timing:</span>{" "}
                        {formData.timing}
                      </p>
                    )}
                  </div>
                </div>

                {/* Bank Details */}
                <div className="space-y-4">
                  <h2 className="text-xl font-bold text-[#2e1a58]">
                    Bank Details
                  </h2>

                  <div>
                    <label className="block text-[#2e1a58] font-medium mb-2">
                      Account Holder Name *
                    </label>
                    <input
                      type="text"
                      name="bankDetails.accountName"
                      value={formData.bankDetails.accountName}
                      onChange={handleInputChange}
                      required
                      disabled={isSubmitting}
                      className={getFieldClasses(
                        "bankDetails.accountName",
                        "w-full px-3 py-2 border rounded-md bg-white focus:outline-none focus:ring-2 disabled:bg-gray-100 disabled:cursor-not-allowed"
                      )}
                    />
                    {hasFieldErrors("bankDetails.accountName") && (
                      <div className="mt-1 text-red-600 text-sm">
                        {getFieldErrors("bankDetails.accountName").map(
                          (error, index) => (
                            <p key={index}>• {error}</p>
                          )
                        )}
                      </div>
                    )}
                  </div>

                  <div className="flex flex-col lg:flex-row gap-4">
                    <div className="flex-1">
                      <label className="block text-[#2e1a58] font-medium mb-2">
                        Account Number *
                      </label>
                      <input
                        type="text"
                        name="bankDetails.accountNumber"
                        value={formData.bankDetails.accountNumber}
                        onChange={handleInputChange}
                        required
                        disabled={isSubmitting}
                        className={getFieldClasses(
                          "bankDetails.accountNumber",
                          "w-full px-3 py-2 border rounded-md bg-white focus:outline-none focus:ring-2 disabled:bg-gray-100 disabled:cursor-not-allowed"
                        )}
                      />
                      {hasFieldErrors("bankDetails.accountNumber") && (
                        <div className="mt-1 text-red-600 text-sm">
                          {getFieldErrors("bankDetails.accountNumber").map(
                            (error, index) => (
                              <p key={index}>• {error}</p>
                            )
                          )}
                        </div>
                      )}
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
                      Owner Name *
                    </label>
                    <input
                      type="text"
                      name="ownerName"
                      value={formData.ownerName}
                      onChange={handleInputChange}
                      required
                      disabled={isSubmitting}
                      className={getFieldClasses(
                        "ownerName",
                        "w-full px-3 py-2 border rounded-md bg-white focus:outline-none focus:ring-2 disabled:bg-gray-100 disabled:cursor-not-allowed"
                      )}
                    />
                    {hasFieldErrors("ownerName") && (
                      <div className="mt-1 text-red-600 text-sm">
                        {getFieldErrors("ownerName").map((error, index) => (
                          <p key={index}>• {error}</p>
                        ))}
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="block text-[#2e1a58] font-medium mb-2">
                      Whatsapp No. *
                    </label>
                    <input
                      type="tel"
                      name="whatsappNumber"
                      value={formData.whatsappNumber}
                      onChange={handleInputChange}
                      required
                      placeholder="10 digits (e.g., 9876543210)"
                      maxLength={10}
                      disabled={isSubmitting}
                      className={getFieldClasses(
                        "whatsappNumber",
                        "w-full px-3 py-2 border rounded-md bg-white focus:outline-none focus:ring-2 disabled:bg-gray-100 disabled:cursor-not-allowed"
                      )}
                    />
                    {hasFieldErrors("whatsappNumber") && (
                      <div className="mt-1 text-red-600 text-sm">
                        {getFieldErrors("whatsappNumber").map(
                          (error, index) => (
                            <p key={index}>• {error}</p>
                          )
                        )}
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="block text-[#2e1a58] font-medium mb-2">
                      Owner Address *
                    </label>
                    <textarea
                      name="ownerAddress"
                      value={formData.ownerAddress}
                      onChange={handleInputChange}
                      required
                      rows={3}
                      disabled={isSubmitting}
                      className={getFieldClasses(
                        "ownerAddress",
                        "w-full px-3 py-2 border rounded-md bg-white focus:outline-none focus:ring-2 disabled:bg-gray-100 disabled:cursor-not-allowed"
                      )}
                    />
                    {hasFieldErrors("ownerAddress") && (
                      <div className="mt-1 text-red-600 text-sm">
                        {getFieldErrors("ownerAddress").map((error, index) => (
                          <p key={index}>• {error}</p>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Document Uploads */}
                <div className="flex gap-4">
                  {renderFileUpload("fssaiPhoto", "FSSAI Photo *")}
                  {renderFileUpload("panCardPhoto", "PAN Card *")}
                </div>
                {isEditMode && (
                  <p className="text-sm text-gray-600 mt-2">
                    💡 Note: In edit mode, existing documents are preserved. You
                    can optionally upload new files to replace the current ones.
                    If you don't upload new files, the existing documents will
                    be kept.
                  </p>
                )}
                {hasFieldErrors("fssaiPhoto") && (
                  <div className="mt-1 text-red-600 text-sm">
                    {getFieldErrors("fssaiPhoto").map((error, index) => (
                      <p key={index}>• {error}</p>
                    ))}
                  </div>
                )}
                {hasFieldErrors("panCardPhoto") && (
                  <div className="mt-1 text-red-600 text-sm">
                    {getFieldErrors("panCardPhoto").map((error, index) => (
                      <p key={index}>• {error}</p>
                    ))}
                  </div>
                )}

                {/* IFSC Code - Last item in right column */}
                <div>
                  <label className="block text-[#2e1a58] font-medium mb-2">
                    IFSC Code *
                  </label>
                  <input
                    type="text"
                    name="bankDetails.ifscCode"
                    value={formData.bankDetails.ifscCode}
                    onChange={handleInputChange}
                    required
                    placeholder="11 characters (e.g., AAAA0XXXXXX)"
                    maxLength={11}
                    disabled={isSubmitting}
                    className={getFieldClasses(
                      "bankDetails.ifscCode",
                      "w-full px-3 py-2 border rounded-md bg-white focus:outline-none focus:ring-2 disabled:bg-gray-100 disabled:cursor-not-allowed"
                    )}
                  />
                  {hasFieldErrors("bankDetails.ifscCode") && (
                    <div className="mt-1 text-red-600 text-sm">
                      {getFieldErrors("bankDetails.ifscCode").map(
                        (error, index) => (
                          <p key={index}>• {error}</p>
                        )
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Submit Button */}
            <div className="mt-10 text-center">
              <button
                type="submit"
                disabled={isSubmitting}
                className="bg-[#2e1a58] text-white px-8 py-3 rounded-md font-medium hover:bg-[#1a0f3a] transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center justify-center mx-auto"
              >
                {isSubmitting ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    {isEditMode
                      ? "Updating Restaurant..."
                      : "Creating Restaurant..."}
                  </>
                ) : isEditMode ? (
                  "Update Restaurant"
                ) : (
                  "Submit"
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </ProtectedRoute>
  );
}

export default RequirementsPage;
