import { create } from "zustand";
import { persist } from "zustand/middleware";
import { useReportStore } from "./useReportStore";

export interface Farmacia {
  id: string;
  name: string;
}

interface PharmacyState {
  pharmacies: Farmacia[];
  selectedPharmacy: Farmacia | null;
  setPharmacies: (pharmacies: Farmacia[]) => void;
  setSelectedPharmacy: (pharmacy: Farmacia | null) => void;
  clearPharmacies: () => void;
}

export const usePharmacyStore = create<PharmacyState>()(
  persist(
    (set) => ({
      pharmacies: [],
      selectedPharmacy: null,
      setPharmacies: (pharmacies) => set({ pharmacies }),
      setSelectedPharmacy: (pharmacy) => set({ selectedPharmacy: pharmacy }),
      clearPharmacies: () => {
        set({ pharmacies: [], selectedPharmacy: null });
        // Importación dinámica para evitar ciclos si fuera necesario,
        // pero aquí podemos simplemente usar el store global
        useReportStore.getState().clearReport();
      },
    }),
    {
      name: "pharmacy-storage", // name of the item in the storage (must be unique)
    },
  ),
);
