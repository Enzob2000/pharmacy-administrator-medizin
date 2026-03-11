/**
 * clearAllStores
 *
 * Utility function to clear ALL Zustand persisted stores at once.
 * Call this BEFORE signOut() to guarantee a clean session termination.
 */
import { useAuthStore } from "@/store/useAuthStore";
import { usePharmacyStore } from "@/store/usePharmaciesStore";
import { useVentasStore } from "@/store/useVentasStore";
import { useViewStore } from "@/store/useViewStore";
import { useReportStore } from "@/store/useReportStore";

export function clearAllStores() {
  useAuthStore.getState().clearAuth();
  usePharmacyStore.getState().clearPharmacies();
  useVentasStore.getState().clearVentas();
  useViewStore.getState().resetView();
  useReportStore.getState().clearReport();

  // Also remove persisted keys from localStorage for a full clean slate
  localStorage.removeItem("auth-storage");
  localStorage.removeItem("pharmacy-storage");
  localStorage.removeItem("view-storage");
  localStorage.removeItem("startedSession");
}
