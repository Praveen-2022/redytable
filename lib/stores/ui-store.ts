import { create } from "zustand";
import { persist } from "zustand/middleware";

// UI Store Interface
interface UIState {
  // Sidebar state
  sidebarOpen: boolean;

  // Modal states
  modals: {
    [key: string]: boolean;
  };

  // Current page/route
  currentPage: string;

  // Theme preferences
  theme: "light" | "dark" | "system";

  // Loading states
  loadingStates: {
    [key: string]: boolean;
  };

  // Notifications
  notifications: Array<{
    id: string;
    type: "success" | "error" | "warning" | "info";
    message: string;
    duration?: number;
  }>;

  // Actions
  toggleSidebar: () => void;
  setSidebarOpen: (open: boolean) => void;
  openModal: (modalId: string) => void;
  closeModal: (modalId: string) => void;
  closeAllModals: () => void;
  setCurrentPage: (page: string) => void;
  setTheme: (theme: "light" | "dark" | "system") => void;
  setLoading: (key: string, loading: boolean) => void;
  addNotification: (
    notification: Omit<UIState["notifications"][0], "id">
  ) => void;
  removeNotification: (id: string) => void;
  clearNotifications: () => void;
}

// UI Store Implementation
export const useUIStore = create<UIState>()(
  persist(
    (set, get) => ({
      // Initial State
      sidebarOpen: false,
      modals: {},
      currentPage: "/",
      theme: "system",
      loadingStates: {},
      notifications: [],

      // Actions
      toggleSidebar: () => {
        set((state) => ({ sidebarOpen: !state.sidebarOpen }));
      },

      setSidebarOpen: (open: boolean) => {
        set({ sidebarOpen: open });
      },

      openModal: (modalId: string) => {
        set((state) => ({
          modals: {
            ...state.modals,
            [modalId]: true,
          },
        }));
      },

      closeModal: (modalId: string) => {
        set((state) => ({
          modals: {
            ...state.modals,
            [modalId]: false,
          },
        }));
      },

      closeAllModals: () => {
        set({ modals: {} });
      },

      setCurrentPage: (page: string) => {
        set({ currentPage: page });
      },

      setTheme: (theme: "light" | "dark" | "system") => {
        set({ theme });
      },

      setLoading: (key: string, loading: boolean) => {
        set((state) => ({
          loadingStates: {
            ...state.loadingStates,
            [key]: loading,
          },
        }));
      },

      addNotification: (notification) => {
        const id = Math.random().toString(36).substr(2, 9);
        const newNotification = {
          ...notification,
          id,
          duration: notification.duration || 5000,
        };

        set((state) => ({
          notifications: [...state.notifications, newNotification],
        }));

        // Auto-remove notification after duration
        if (newNotification.duration > 0) {
          setTimeout(() => {
            get().removeNotification(id);
          }, newNotification.duration);
        }
      },

      removeNotification: (id: string) => {
        set((state) => ({
          notifications: state.notifications.filter((n) => n.id !== id),
        }));
      },

      clearNotifications: () => {
        set({ notifications: [] });
      },
    }),
    {
      name: "ui-storage",
      partialize: (state) => ({
        theme: state.theme,
        sidebarOpen: state.sidebarOpen,
      }),
    }
  )
);
