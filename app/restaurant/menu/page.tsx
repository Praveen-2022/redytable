"use client";
import React, { useState, useCallback, useRef, useEffect } from "react";
import { useAuthStore } from "@/lib/stores/auth-store";
import {
  useRestaurant,
  useRestaurantItems,
  useCreateItems,
  useUpdateItem,
  useToggleItemAvailability,
} from "@/hooks/useRestaurant";
import ProtectedRoute from "@/components/auth/ProtectedRoute";

interface MenuItem {
  id: string;
  foodItem: string;
  time: string;
  price: string;
  vegNon: string;
  image: File | null;
  imagePreview: string | null;
  isEditing: boolean;
  _id?: string; // For existing items from backend
  imageSrc?: string; // For existing items from backend
  isAvailable?: boolean; // For existing items from backend
}

const MenuItemCard = React.memo(
  ({
    item,
    onInputChange,
    onFileChange,
    onToggleEdit,
    onDelete,
    onToggleAvailability,
    validationErrors = [],
  }: {
    item: MenuItem;
    onInputChange: (id: string, field: string, value: string) => void;
    onFileChange: (id: string, e: React.ChangeEvent<HTMLInputElement>) => void;
    onToggleEdit: (id: string) => void;
    onDelete: (id: string) => void;
    onToggleAvailability: (id: string, isAvailable: boolean) => void;
    validationErrors?: string[];
  }) => {
    const foodId = React.useId();
    const timeId = React.useId();
    const priceId = React.useId();
    const typeId = React.useId();

    const renderFileUpload = (id: string, currentPreview: string | null) => {
      return (
        <div className="relative">
          <input
            type="file"
            onChange={(e) => onFileChange(id, e)}
            accept="image/*"
            disabled={!item.isEditing}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
            id={`image-${id}`}
          />
          <label
            htmlFor={`image-${id}`}
            className={`flex items-center justify-center w-full aspect-[3/2] border border-dashed border-[#2e1a58] rounded bg-white transition-colors cursor-pointer overflow-hidden ${
              item.isEditing ? "hover:bg-gray-50" : "cursor-not-allowed"
            } ${
              validationErrors.some((err) => err.includes("Food image"))
                ? "border-red-500"
                : ""
            }`}
          >
            {currentPreview ? (
              <div className="w-full h-full relative">
                <img
                  src={currentPreview}
                  alt="Food preview"
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    console.error("Image failed to load:", currentPreview);
                    e.currentTarget.style.display = "none";
                  }}
                />
                {item.isEditing && (
                  <div className="absolute inset-0 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity duration-200 bg-white bg-opacity-50">
                    <div className="text-center">
                      <svg
                        className="mx-auto h-3 w-3 text-[#2e1a58]"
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
                      <span className="text-xs text-[#2e1a58]">Change</span>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center">
                <svg
                  className="mx-auto h-4 w-4 text-[#2e1a58] mb-1"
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
                <span className="text-[#2e1a58] font-medium text-xs">
                  Upload
                </span>
              </div>
            )}
          </label>
        </div>
      );
    };

    return (
      <div className="bg-white rounded-lg p-3 border border-[#2e1a58] shadow-sm">
        {/* Image Section */}
        <div className="mb-2">
          <label className="block text-[#2e1a58] font-medium text-xs mb-1">
            Food Image
          </label>
          {renderFileUpload(
            item.id,
            item.imagePreview || item.imageSrc || null
          )}
        </div>

        {/* Form Fields */}
        <div className="space-y-2">
          <div>
            <label
              htmlFor={foodId}
              className="block text-[#2e1a58] font-medium text-xs mb-1"
            >
              Food Item
            </label>
            <input
              id={foodId}
              type="text"
              value={item.foodItem}
              onChange={(e) =>
                onInputChange(item.id, "foodItem", e.target.value)
              }
              disabled={!item.isEditing}
              placeholder="Enter food name"
              className={`w-full px-2 py-1 text-sm border rounded bg-white focus:outline-none focus:ring-1 ${
                validationErrors.some((err) => err.includes("Food item name"))
                  ? "border-red-500 focus:ring-red-500"
                  : "border-[#2e1a58] focus:ring-[#2e1a58]"
              } ${!item.isEditing ? "bg-gray-50 cursor-not-allowed" : ""}`}
            />
          </div>

          <div className="grid grid-cols-3 gap-1">
            <div>
              <label
                htmlFor={timeId}
                className="block text-[#2e1a58] font-medium text-xs mb-1"
              >
                Time
              </label>
              <input
                id={timeId}
                type="text"
                value={item.time}
                onChange={(e) => onInputChange(item.id, "time", e.target.value)}
                disabled={!item.isEditing}
                placeholder="mins"
                className={`w-full px-2 py-1 text-xs border rounded bg-white focus:outline-none focus:ring-1 ${
                  validationErrors.some((err) =>
                    err.includes("Preparation time")
                  )
                    ? "border-red-500 focus:ring-red-500"
                    : "border-[#2e1a58] focus:ring-[#2e1a58]"
                } ${!item.isEditing ? "bg-gray-50 cursor-not-allowed" : ""}`}
              />
            </div>
            <div>
              <label
                htmlFor={priceId}
                className="block text-[#2e1a58] font-medium text-xs mb-1"
              >
                Price
              </label>
              <input
                id={priceId}
                type="text"
                value={item.price}
                onChange={(e) =>
                  onInputChange(item.id, "price", e.target.value)
                }
                disabled={!item.isEditing}
                placeholder="₹"
                className={`w-full px-2 py-1 text-xs border rounded bg-white focus:outline-none focus:ring-1 ${
                  validationErrors.some((err) => err.includes("Price"))
                    ? "border-red-500 focus:ring-red-500"
                    : "border-[#2e1a58] focus:ring-[#2e1a58]"
                } ${!item.isEditing ? "bg-gray-50 cursor-not-allowed" : ""}`}
              />
            </div>
            <div>
              <label
                htmlFor={typeId}
                className="block text-[#2e1a58] font-medium text-xs mb-1"
              >
                Type
              </label>
              <select
                id={typeId}
                value={item.vegNon}
                onChange={(e) =>
                  onInputChange(item.id, "vegNon", e.target.value)
                }
                disabled={!item.isEditing}
                className={`w-full px-2 py-1 text-xs border rounded bg-white focus:outline-none focus:ring-1 ${
                  validationErrors.some((err) => err.includes("Veg or Non-Veg"))
                    ? "border-red-500 focus:ring-red-500"
                    : "border-[#2e1a58] focus:ring-[#2e1a58]"
                } ${!item.isEditing ? "bg-gray-50 cursor-not-allowed" : ""}`}
              >
                <option value="">Select</option>
                <option value="Veg">Veg</option>
                <option value="Non-Veg">Non-Veg</option>
              </select>
            </div>
          </div>
        </div>

        {/* Validation Errors */}
        {validationErrors.length > 0 && (
          <div className="mt-2 space-y-1">
            {validationErrors.map((error, index) => (
              <p key={index} className="text-red-500 text-xs">
                • {error}
              </p>
            ))}
          </div>
        )}

        {/* Action Buttons - Right Aligned */}
        <div className="flex justify-end gap-1 mt-2">
          {item._id && (
            <button
              onClick={() => onToggleAvailability(item.id, !item.isAvailable)}
              className={`px-2 py-1 rounded text-xs font-medium transition-colors ${
                item.isAvailable
                  ? "bg-green-500 text-white hover:bg-green-600"
                  : "bg-red-500 text-white hover:bg-red-600"
              }`}
            >
              {item.isAvailable ? "Available" : "Unavailable"}
            </button>
          )}
          <button
            onClick={() => onToggleEdit(item.id)}
            className="bg-[#2e1a58] text-white px-2 py-1 rounded text-xs font-medium hover:bg-[#1a0f3a] transition-colors"
          >
            {item.isEditing ? "Done" : "Edit"}
          </button>
          <button
            onClick={() => onDelete(item.id)}
            className="bg-red-500 text-white px-2 py-1 rounded text-xs font-medium hover:bg-red-600 transition-colors"
          >
            Delete
          </button>
        </div>
      </div>
    );
  }
);

// Add New Item Card Component
const AddNewItemCard = React.memo(({ onAdd }: { onAdd: () => void }) => {
  return (
    <div
      onClick={onAdd}
      className="bg-white rounded-lg p-3 border-2 border-dashed border-[#2e1a58] shadow-sm cursor-pointer hover:bg-gray-50 transition-colors flex flex-col items-center justify-center h-48 sm:h-auto sm:aspect-[3/2]"
    >
      <svg
        className="h-8 w-8 text-[#2e1a58] mb-2"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M12 6v6m0 0v6m0-6h6m-6 0H6"
        />
      </svg>
      <span className="text-[#2e1a58] font-medium text-sm">Add New Item</span>
    </div>
  );
});

function RestaurantMenuPage() {
  const { user } = useAuthStore();
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [validationErrors, setValidationErrors] = useState<{
    [key: string]: string[];
  }>({});

  // Fetch restaurant and items data
  const {
    data: restaurantData,
    isLoading: restaurantLoading,
    error: restaurantError,
  } = useRestaurant(user?._id);
  const {
    data: itemsData,
    isLoading: itemsLoading,
    error: itemsError,
  } = useRestaurantItems(restaurantData?.data?._id || "");
  const createItems = useCreateItems();
  const updateItem = useUpdateItem();
  const toggleItemAvailability = useToggleItemAvailability();

  // Load existing items from backend
  useEffect(() => {
    if (itemsData?.data) {
      const existingItems = itemsData.data.map((item: any) => ({
        id: item._id, // Use backend ID as local ID
        _id: item._id,
        foodItem: item.foodItem || "",
        time: item.preparationTime?.toString() || "",
        price: item.price?.toString() || "",
        vegNon: item.vegNon || "",
        image: null,
        imagePreview: null,
        imageSrc: item.imageSrc,
        isEditing: false,
        isAvailable: item.isAvailable !== false, // Default to true if not specified
      }));
      setMenuItems(existingItems);
    }
  }, [itemsData]);

  // Validation function
  const validateMenuItems = useCallback(() => {
    const errors: { [key: string]: string[] } = {};

    menuItems.forEach((item) => {
      const itemErrors: string[] = [];

      // Check if food item name is provided
      if (!item.foodItem.trim()) {
        itemErrors.push("Food item name is required");
      }

      // Check if time is provided and is a valid number
      if (!item.time.trim()) {
        itemErrors.push("Preparation time is required");
      } else if (isNaN(Number(item.time)) || Number(item.time) <= 0) {
        itemErrors.push("Preparation time must be a positive number");
      }

      // Check if price is provided and is a valid number
      if (!item.price.trim()) {
        itemErrors.push("Price is required");
      } else if (isNaN(Number(item.price)) || Number(item.price) <= 0) {
        itemErrors.push("Price must be a positive number");
      }

      // Check if type is selected
      if (!item.vegNon) {
        itemErrors.push("Please select Veg or Non-Veg");
      }

      // Check if image is uploaded (only for new items)
      if (!item._id && !item.image) {
        itemErrors.push("Food image is required");
      }

      if (itemErrors.length > 0) {
        errors[item.id] = itemErrors;
      }
    });

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  }, [menuItems]);

  const handleInputChange = useCallback(
    (id: string, field: string, value: string) => {
      setMenuItems((prev) => {
        const updatedItems = prev.map((item) =>
          item.id === id ? { ...item, [field]: value } : item
        );
        return updatedItems;
      });
      setHasUnsavedChanges(true);

      // Clear validation error for this field when user starts typing
      if (validationErrors[id]) {
        setValidationErrors((prev) => ({
          ...prev,
          [id]: prev[id].filter(
            (error) =>
              !error.includes(
                field === "foodItem"
                  ? "Food item name"
                  : field === "time"
                  ? "Preparation time"
                  : field === "price"
                  ? "Price"
                  : field === "vegNon"
                  ? "Veg or Non-Veg"
                  : ""
              )
          ),
        }));
      }
    },
    [validationErrors]
  );

  const handleFileChange = useCallback(
    (id: string, e: React.ChangeEvent<HTMLInputElement>) => {
      const { files } = e.target;
      if (files && files[0]) {
        const file = files[0];
        const previewUrl = URL.createObjectURL(file);

        setMenuItems((prev) =>
          prev.map((item) =>
            item.id === id
              ? { ...item, image: file, imagePreview: previewUrl }
              : item
          )
        );
        setHasUnsavedChanges(true);

        // Clear image validation error
        if (validationErrors[id]) {
          setValidationErrors((prev) => ({
            ...prev,
            [id]: prev[id].filter((error) => !error.includes("Food image")),
          }));
        }
      }
    },
    [validationErrors]
  );

  const addNewCard = useCallback(() => {
    const newItem: MenuItem = {
      id: Date.now().toString(),
      foodItem: "",
      time: "",
      price: "",
      vegNon: "",
      image: null,
      imagePreview: null,
      isEditing: true,
    };
    setMenuItems((prev) => [...prev, newItem]);
    setHasUnsavedChanges(true);
  }, []);

  const deleteCard = useCallback((id: string) => {
    setMenuItems((prev) => prev.filter((item) => item.id !== id));
    setHasUnsavedChanges(true);

    // Remove validation errors for deleted item
    setValidationErrors((prev) => {
      const newErrors = { ...prev };
      delete newErrors[id];
      return newErrors;
    });
  }, []);

  const toggleEdit = useCallback((id: string) => {
    setMenuItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, isEditing: !item.isEditing } : item
      )
    );
  }, []);

  const handleToggleAvailability = useCallback(
    async (id: string, isAvailable: boolean) => {
      const item = menuItems.find((item) => item.id === id);
      if (!item?._id) return;

      try {
        await toggleItemAvailability.mutateAsync({
          itemId: item._id,
          isAvailable,
        });
        setMenuItems((prev) =>
          prev.map((item) => (item.id === id ? { ...item, isAvailable } : item))
        );
      } catch (error) {
        console.error("Failed to toggle availability:", error);
      }
    },
    [menuItems, toggleItemAvailability]
  );

  const saveAllChanges = useCallback(async () => {
    // Validate before saving
    if (!validateMenuItems()) {
      return; // Don't save if validation fails
    }

    if (!restaurantData?.data?._id) {
      console.error("No restaurant ID available");
      return;
    }

    try {
      // Separate new items and existing items
      const newItems = menuItems.filter(
        (item) => !item._id && item.foodItem.trim() !== ""
      );
      const existingItems = menuItems.filter((item) => item._id);

      // Create new items
      if (newItems.length > 0) {
        const itemsToCreate = newItems.map((item) => ({
          foodItem: item.foodItem,
          preparationTime: parseInt(item.time),
          price: parseFloat(item.price),
          vegNon: item.vegNon,
          // Note: Image upload would need to be handled separately
          // For now, we'll skip images for new items
        }));

        await createItems.mutateAsync({
          restaurantId: restaurantData.data._id,
          items: itemsToCreate,
        });
      }

      // Update existing items
      for (const item of existingItems) {
        if (item.isEditing) {
          await updateItem.mutateAsync({
            itemId: item._id!,
            data: {
              foodItem: item.foodItem,
              preparationTime: parseInt(item.time),
              price: parseFloat(item.price),
              vegNon: item.vegNon,
            },
          });
        }
      }

      // Remove empty items and set all to not editing
      setMenuItems((prev) =>
        prev
          .filter((item) => item.foodItem.trim() !== "")
          .map((item) => ({ ...item, isEditing: false }))
      );
      setHasUnsavedChanges(false);
      setValidationErrors({}); // Clear all validation errors
    } catch (error) {
      console.error("Failed to save changes:", error);
    }
  }, [validateMenuItems, menuItems, restaurantData, createItems, updateItem]);

  // Check if there are any validation errors
  const hasValidationErrors = Object.keys(validationErrors).length > 0;

  if (restaurantLoading) {
    return (
      <ProtectedRoute>
        <div className="min-h-screen bg-[#f4f3f8] py-6 px-4">
          <div className="max-w-7xl mx-auto">
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#2e1a58] mx-auto"></div>
              <p className="mt-4 text-[#2e1a58]">Loading restaurant data...</p>
            </div>
          </div>
        </div>
      </ProtectedRoute>
    );
  }

  // Handle case where user doesn't have a restaurant yet
  if (restaurantError || !restaurantData?.data) {
    return (
      <ProtectedRoute>
        <div className="min-h-screen bg-[#f4f3f8] py-6 px-4">
          <div className="max-w-7xl mx-auto">
            <div className="text-center py-8">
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
                restaurant to manage menu items.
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
      </ProtectedRoute>
    );
  }

  if (itemsLoading) {
    return (
      <ProtectedRoute>
        <div className="min-h-screen bg-[#f4f3f8] py-6 px-4">
          <div className="max-w-7xl mx-auto">
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#2e1a58] mx-auto"></div>
              <p className="mt-4 text-[#2e1a58]">Loading menu items...</p>
            </div>
          </div>
        </div>
      </ProtectedRoute>
    );
  }

  if (itemsError) {
    return (
      <ProtectedRoute>
        <div className="min-h-screen bg-[#f4f3f8] py-6 px-4">
          <div className="max-w-7xl mx-auto">
            <div className="text-center py-8">
              <p className="text-red-600 mb-4">Failed to load menu items</p>
              <button
                onClick={() => window.location.reload()}
                className="bg-[#2e1a58] text-white px-4 py-2 rounded-md"
              >
                Retry
              </button>
            </div>
          </div>
        </div>
      </ProtectedRoute>
    );
  }

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-[#f4f3f8] py-6 px-4">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-2xl font-bold text-center text-[#2e1a58] mb-1">
            Restaurant Menu
          </h1>
          <p className="text-center text-gray-600 mb-6 text-sm">
            List only those menu items which are made in under{" "}
            <span className="text-red-500 font-semibold">8mins</span>
          </p>

          {/* Menu Items Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 mb-8">
            {menuItems.map((item) => (
              <MenuItemCard
                key={item.id}
                item={item}
                onInputChange={handleInputChange}
                onFileChange={handleFileChange}
                onToggleEdit={toggleEdit}
                onDelete={deleteCard}
                onToggleAvailability={handleToggleAvailability}
                validationErrors={validationErrors[item.id] || []}
              />
            ))}
            <AddNewItemCard onAdd={addNewCard} />
          </div>

          {/* Save Button - Bottom Center */}
          {hasUnsavedChanges && (
            <div className="flex flex-col items-center">
              <button
                onClick={saveAllChanges}
                disabled={
                  hasValidationErrors ||
                  createItems.isPending ||
                  updateItem.isPending
                }
                className={`px-8 py-3 rounded-md text-sm font-medium transition-colors ${
                  hasValidationErrors ||
                  createItems.isPending ||
                  updateItem.isPending
                    ? "bg-gray-400 text-gray-600 cursor-not-allowed"
                    : "bg-[#2e1a58] text-white hover:bg-[#1a0f3a]"
                }`}
              >
                {createItems.isPending || updateItem.isPending
                  ? "Saving..."
                  : "Save All Changes"}
              </button>
              {hasValidationErrors && (
                <p className="text-red-500 text-sm mt-2 text-center">
                  Please fix all validation errors before saving
                </p>
              )}
            </div>
          )}

          {/* Empty State */}
          {menuItems.length === 0 && (
            <div className="text-center py-8">
              <div className="text-gray-400 mb-3">
                <svg
                  className="mx-auto h-12 w-12"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1}
                    d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                  />
                </svg>
              </div>
              <h3 className="text-base font-medium text-[#2e1a58] mb-1">
                No menu items yet
              </h3>
              <p className="text-gray-500 mb-3 text-sm">
                Start by adding your first menu item
              </p>
            </div>
          )}
        </div>
      </div>
    </ProtectedRoute>
  );
}

export default RestaurantMenuPage;
