import { create } from "zustand";

interface ViewState {
  view: "OPERATIVA" | "CONTABLE";
  toggleView: () => void;
}

export const useViewStore = create<ViewState>((set) => ({
  view: "OPERATIVA", // Vista por defecto
  toggleView: () =>
    set((state) => ({
      view: state.view === "OPERATIVA" ? "CONTABLE" : "OPERATIVA",
    })),
}));
