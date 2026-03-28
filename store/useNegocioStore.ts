import { create } from "zustand";
import { persist } from "zustand/middleware";
import { useReportStore } from "./useReportStore";

export interface Negocio {
  id: string;
  name: string;
}

interface NegocioState {
  negocios: Negocio[];
  selectedNegocio: Negocio | null;
  setNegocios: (negocios: Negocio[]) => void;
  setSelectedNegocio: (negocio: Negocio | null) => void;
  clearNegocios: () => void;
}

export const useNegocioStore = create<NegocioState>()(
  persist(
    (set) => ({
      negocios: [],
      selectedNegocio: null,
      setNegocios: (negocios) => set({ negocios }),
      setSelectedNegocio: (negocio) => set({ selectedNegocio: negocio }),
      clearNegocios: () => {
        set({ negocios: [], selectedNegocio: null });
        // Importación dinámica para evitar ciclos si fuera necesario,
        // pero aquí podemos simplemente usar el store global
        useReportStore.getState().clearReport();
      },
    }),
    {
      name: "negocio-storage", // name of the item in the storage (must be unique)
    },
  ),
);
