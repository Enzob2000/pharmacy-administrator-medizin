import { create } from "zustand";
import { persist } from "zustand/middleware";

export type ViewType = "OPERATIVA" | "ADMINISTRATIVO" | "CONTABLE" | "SENIAT";

interface ViewState {
  view: ViewType;
  setView: (view: ViewType) => void;
  toggleView: () => void; // Keeping it for backward compatibility if needed, but setView is preferred
  resetView: () => void;
}

export const useViewStore = create<ViewState>()(
  persist(
    (set) => ({
      view: "OPERATIVA", // Vista por defecto
      setView: (view) => set({ view }),
      toggleView: () =>
        set((state) => ({
          view: state.view === "OPERATIVA" ? "ADMINISTRATIVO" : "OPERATIVA",
        })),
      resetView: () => set({ view: "OPERATIVA" }),
    }),
    {
      name: "view-storage", // Nombre en localStorage
    },
  ),
);
