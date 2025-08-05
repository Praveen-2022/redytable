import { create } from "zustand";
import { persist } from "zustand/middleware";

// Types
export interface MenuItem {
  id: string;
  foodItem: string;
  time: string;
  price: string;
  vegNon: string;
  image: File | null;
  imagePreview: string | null;
  isEditing: boolean;
}

export interface RegistrationForm {
  restaurantName: string;
  restaurantAddress: string;
  phoneNo: string;
  restaurantTiming: string;
  ownerName: string;
  whatsappNo: string;
  ownerAddress: string;
  accountHolderName: string;
  accountNumber: string;
  ifscCode: string;
  fssaiPhoto: File | null;
  panCard: File | null;
}

export interface ProfileForm {
  name: string;
  restaurantAddress: string;
  timing: string;
  restaurantName: string;
  whatsappNo: string;
  phoneNo: string;
}

// Form Store Interface
interface FormState {
  // Registration form data
  registrationData: Partial<RegistrationForm>;

  // Menu items data
  menuItems: MenuItem[];

  // Profile form data
  profileData: Partial<ProfileForm>;

  // Form validation errors
  validationErrors: {
    [formName: string]: {
      [fieldName: string]: string[];
    };
  };

  // Actions
  updateRegistrationData: (data: Partial<RegistrationForm>) => void;
  clearRegistrationData: () => void;

  updateMenuItems: (items: MenuItem[]) => void;
  addMenuItem: (item: MenuItem) => void;
  updateMenuItem: (id: string, updates: Partial<MenuItem>) => void;
  removeMenuItem: (id: string) => void;
  clearMenuItems: () => void;

  updateProfileData: (data: Partial<ProfileForm>) => void;
  clearProfileData: () => void;

  setValidationErrors: (
    formName: string,
    errors: { [fieldName: string]: string[] }
  ) => void;
  clearValidationErrors: (formName: string) => void;
  clearAllValidationErrors: () => void;
}

// Form Store Implementation
export const useFormStore = create<FormState>()(
  persist(
    (set, get) => ({
      // Initial State
      registrationData: {},
      menuItems: [],
      profileData: {},
      validationErrors: {},

      // Registration Actions
      updateRegistrationData: (data: Partial<RegistrationForm>) => {
        set((state) => ({
          registrationData: {
            ...state.registrationData,
            ...data,
          },
        }));
      },

      clearRegistrationData: () => {
        set({ registrationData: {} });
      },

      // Menu Items Actions
      updateMenuItems: (items: MenuItem[]) => {
        set({ menuItems: items });
      },

      addMenuItem: (item: MenuItem) => {
        set((state) => ({
          menuItems: [...state.menuItems, item],
        }));
      },

      updateMenuItem: (id: string, updates: Partial<MenuItem>) => {
        set((state) => ({
          menuItems: state.menuItems.map((item) =>
            item.id === id ? { ...item, ...updates } : item
          ),
        }));
      },

      removeMenuItem: (id: string) => {
        set((state) => ({
          menuItems: state.menuItems.filter((item) => item.id !== id),
        }));
      },

      clearMenuItems: () => {
        set({ menuItems: [] });
      },

      // Profile Actions
      updateProfileData: (data: Partial<ProfileForm>) => {
        set((state) => ({
          profileData: {
            ...state.profileData,
            ...data,
          },
        }));
      },

      clearProfileData: () => {
        set({ profileData: {} });
      },

      // Validation Actions
      setValidationErrors: (
        formName: string,
        errors: { [fieldName: string]: string[] }
      ) => {
        set((state) => ({
          validationErrors: {
            ...state.validationErrors,
            [formName]: errors,
          },
        }));
      },

      clearValidationErrors: (formName: string) => {
        set((state) => {
          const newErrors = { ...state.validationErrors };
          delete newErrors[formName];
          return { validationErrors: newErrors };
        });
      },

      clearAllValidationErrors: () => {
        set({ validationErrors: {} });
      },
    }),
    {
      name: "form-storage",
      partialize: (state) => ({
        registrationData: state.registrationData,
        profileData: state.profileData,
      }),
      // Don't persist menuItems as they might contain File objects
      // Don't persist validationErrors as they're temporary
    }
  )
);
