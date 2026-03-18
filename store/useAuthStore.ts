import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: string;
  id_group?: string;
  id_user?: string;
  image?: string;
  name_group?: string;
  permits: string[];
}

interface AuthState {
  profile: UserProfile | null;
  isHydrated: boolean;
  setProfile: (profile: UserProfile | null) => void;
  setHydrated: (state: boolean) => void;
  clearAuth: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      profile: null,
      isHydrated: false,
      setProfile: (profile) => {
        console.log("[useAuthStore] Setting profile:", profile);
        set({ profile });
      },
      setHydrated: (state) => set({ isHydrated: state }),
      clearAuth: () => set({ profile: null }),
    }),
    {
      name: "auth-storage",
      storage: createJSONStorage(() => localStorage),
      onRehydrateStorage: () => (state) => {
        state?.setHydrated(true);
      },
    },
  ),
);
