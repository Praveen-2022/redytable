import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuthStore } from "@/lib/stores/auth-store";

// API functions
const restaurantAPI = {
  // Get restaurant data
  getRestaurant: async (ownerId?: string, restaurantId?: string) => {
    const params = new URLSearchParams();
    if (ownerId) params.append("ownerId", ownerId);
    if (restaurantId) params.append("restaurantId", restaurantId);

    const response = await fetch(`/api/restaurant/data?${params}`);
    if (!response.ok) {
      const error = await response.json();
      // Don't throw error for 404 (restaurant not found) as it's an expected state
      if (response.status === 404) {
        return { data: null, message: "Restaurant not found" };
      }
      throw new Error(error.message || "Failed to fetch restaurant data");
    }
    return response.json();
  },

  // Create restaurant
  createRestaurant: async (formData: FormData) => {
    const response = await fetch("/api/restaurant/data", {
      method: "POST",
      body: formData,
    });
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || "Failed to create restaurant");
    }
    return response.json();
  },

  // Update restaurant
  updateRestaurant: async (
    restaurantId: string,
    data: any,
    files?: FormData
  ) => {
    const url = `/api/restaurant/data?restaurantId=${restaurantId}`;

    if (files) {
      // If files are present, send FormData
      const response = await fetch(url, {
        method: "PUT",
        body: files,
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Failed to update restaurant");
      }
      return response.json();
    } else {
      // If no files, send JSON data
      const response = await fetch(url, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Failed to update restaurant");
      }
      return response.json();
    }
  },

  // Get restaurant items
  getItems: async (restaurantId: string) => {
    const response = await fetch(
      `/api/restaurant/item?restaurantId=${restaurantId}`
    );
    if (!response.ok) {
      const error = await response.json();
      // Don't throw error for 404 (no items found) as it's an expected state
      if (response.status === 404) {
        return { data: [], message: "No items found" };
      }
      throw new Error(error.message || "Failed to fetch items");
    }
    return response.json();
  },

  // Create items (bulk)
  createItems: async (restaurantId: string, items: any[]) => {
    const response = await fetch("/api/restaurant/item", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ restaurantId, items }),
    });
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || "Failed to create items");
    }
    return response.json();
  },

  // Update item
  updateItem: async (itemId: string, data: any) => {
    const response = await fetch(
      `/api/restaurant/item?itemId=${itemId}&action=update`,
      {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      }
    );
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || "Failed to update item");
    }
    return response.json();
  },

  // Toggle item availability
  toggleItemAvailability: async (itemId: string, isAvailable: boolean) => {
    const response = await fetch(
      `/api/restaurant/item?itemId=${itemId}&action=toggle-availability`,
      {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ isAvailable }),
      }
    );
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || "Failed to toggle item availability");
    }
    return response.json();
  },
};

// React Query hooks
export const useRestaurant = (ownerId?: string, restaurantId?: string) => {
  return useQuery({
    queryKey: ["restaurant", ownerId, restaurantId],
    queryFn: () => restaurantAPI.getRestaurant(ownerId, restaurantId),
    enabled: !!(ownerId || restaurantId),
    retry: (failureCount, error) => {
      // Don't retry on 404 errors as they indicate the restaurant doesn't exist
      if (
        error instanceof Error &&
        error.message.includes("Restaurant not found")
      ) {
        return false;
      }
      return failureCount < 3;
    },
  });
};

export const useCreateRestaurant = () => {
  const queryClient = useQueryClient();
  const { user } = useAuthStore();

  return useMutation({
    mutationFn: restaurantAPI.createRestaurant,
    onSuccess: (data) => {
      // Invalidate and refetch restaurant data
      queryClient.invalidateQueries({ queryKey: ["restaurant"] });
      console.log("Restaurant created successfully:", data);
    },
    onError: (error) => {
      console.error("Failed to create restaurant:", error);
    },
  });
};

export const useUpdateRestaurant = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      restaurantId,
      data,
      files,
    }: {
      restaurantId: string;
      data: any;
      files?: FormData;
    }) => restaurantAPI.updateRestaurant(restaurantId, data, files),
    onSuccess: (data, variables) => {
      // Invalidate and refetch restaurant data
      queryClient.invalidateQueries({ queryKey: ["restaurant"] });
      console.log("Restaurant updated successfully:", data);
    },
    onError: (error) => {
      console.error("Failed to update restaurant:", error);
    },
  });
};

export const useRestaurantItems = (restaurantId: string) => {
  return useQuery({
    queryKey: ["restaurant-items", restaurantId],
    queryFn: () => restaurantAPI.getItems(restaurantId),
    enabled: !!restaurantId,
    retry: (failureCount, error) => {
      // Don't retry on 404 errors as they indicate no items exist
      if (error instanceof Error && error.message.includes("No items found")) {
        return false;
      }
      return failureCount < 3;
    },
  });
};

export const useCreateItems = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      restaurantId,
      items,
    }: {
      restaurantId: string;
      items: any[];
    }) => restaurantAPI.createItems(restaurantId, items),
    onSuccess: (data, variables) => {
      // Invalidate and refetch items
      queryClient.invalidateQueries({
        queryKey: ["restaurant-items", variables.restaurantId],
      });
      console.log("Items created successfully:", data);
    },
    onError: (error) => {
      console.error("Failed to create items:", error);
    },
  });
};

export const useUpdateItem = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ itemId, data }: { itemId: string; data: any }) =>
      restaurantAPI.updateItem(itemId, data),
    onSuccess: (data, variables) => {
      // Invalidate and refetch items
      queryClient.invalidateQueries({ queryKey: ["restaurant-items"] });
      console.log("Item updated successfully:", data);
    },
    onError: (error) => {
      console.error("Failed to update item:", error);
    },
  });
};

export const useToggleItemAvailability = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      itemId,
      isAvailable,
    }: {
      itemId: string;
      isAvailable: boolean;
    }) => restaurantAPI.toggleItemAvailability(itemId, isAvailable),
    onSuccess: (data, variables) => {
      // Invalidate and refetch items
      queryClient.invalidateQueries({ queryKey: ["restaurant-items"] });
      console.log("Item availability toggled successfully:", data);
    },
    onError: (error) => {
      console.error("Failed to toggle item availability:", error);
    },
  });
};
