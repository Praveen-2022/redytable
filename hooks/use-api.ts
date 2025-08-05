import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import axios from "axios";

// API base configuration
const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001/api",
  headers: {
    "Content-Type": "application/json",
  },
});

// Add request interceptor for auth token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("auth-token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Add response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Handle unauthorized access
      localStorage.removeItem("auth-token");
      window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);

// Generic API functions
export const apiClient = {
  get: <T>(url: string) => api.get<T>(url).then((res) => res.data),
  post: <T>(url: string, data?: any) =>
    api.post<T>(url, data).then((res) => res.data),
  put: <T>(url: string, data?: any) =>
    api.put<T>(url, data).then((res) => res.data),
  delete: <T>(url: string) => api.delete<T>(url).then((res) => res.data),
  patch: <T>(url: string, data?: any) =>
    api.patch<T>(url, data).then((res) => res.data),
};

// Custom hooks for common patterns
export function useApiQuery<T>(
  queryKey: string[],
  url: string,
  options?: {
    enabled?: boolean;
    staleTime?: number;
    refetchInterval?: number;
  }
) {
  return useQuery({
    queryKey,
    queryFn: () => apiClient.get<T>(url),
    ...options,
  });
}

export function useApiMutation<T, V>(
  url: string,
  method: "post" | "put" | "patch" | "delete" = "post",
  options?: {
    onSuccess?: (data: T) => void;
    onError?: (error: any) => void;
    invalidateQueries?: string[];
  }
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (variables: V) => {
      switch (method) {
        case "post":
          return apiClient.post<T>(url, variables);
        case "put":
          return apiClient.put<T>(url, variables);
        case "patch":
          return apiClient.patch<T>(url, variables);
        case "delete":
          return apiClient.delete<T>(url);
        default:
          return apiClient.post<T>(url, variables);
      }
    },
    onSuccess: (data) => {
      // Invalidate and refetch queries
      if (options?.invalidateQueries) {
        options.invalidateQueries.forEach((queryKey) => {
          queryClient.invalidateQueries({ queryKey: [queryKey] });
        });
      }
      options?.onSuccess?.(data);
    },
    onError: options?.onError,
  });
}

// Specific hooks for your app
export function useMenuItems() {
  return useApiQuery(["menuItems"], "/menu-items", {
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

export function useRevenueData() {
  return useApiQuery(["revenue"], "/revenue", {
    refetchInterval: 30 * 1000, // 30 seconds
  });
}

export function useUserProfile() {
  return useApiQuery(["profile"], "/profile", {
    staleTime: 10 * 60 * 1000, // 10 minutes
  });
}

export function useUpdateProfile() {
  return useApiMutation("/profile", "put", {
    invalidateQueries: ["profile"],
  });
}

export function useCreateMenuItem() {
  return useApiMutation("/menu-items", "post", {
    invalidateQueries: ["menuItems"],
  });
}

export function useUpdateMenuItem() {
  return useApiMutation("/menu-items", "put", {
    invalidateQueries: ["menuItems"],
  });
}

export function useDeleteMenuItem() {
  return useApiMutation("/menu-items", "delete", {
    invalidateQueries: ["menuItems"],
  });
}
