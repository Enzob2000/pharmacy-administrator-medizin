import { create } from "zustand";
import { persist } from "zustand/middleware";

interface ViewState {
  view: "OPERATIVA" | "CONTABLE";
  toggleView: () => void;
}

export const useViewStore = create<ViewState>()(
  persist(
    (set) => ({
      view: "OPERATIVA", // Vista por defecto
      toggleView: () =>
        set((state) => ({
          view: state.view === "OPERATIVA" ? "CONTABLE" : "OPERATIVA",
        })),
    }),
    {
      name: "view-storage", // Nombre en localStorage
    },
  ),
);
