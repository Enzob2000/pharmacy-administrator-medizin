import { create } from "zustand";
import { VentasTotales } from "@/features/general/ventasTotales/types/ventasTotales.constans";

interface VentasState {
  ventasGlobales: VentasTotales[];
  setVentasGlobales: (ventas: VentasTotales[]) => void;
}

export const useVentasStore = create<VentasState>((set) => ({
  ventasGlobales: [],
  setVentasGlobales: (ventas) => set({ ventasGlobales: ventas }),
}));
