import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface ReportState {
  currentReport: any | null;
  isLoadingReport: boolean;
  setCurrentReport: (report: any) => void;
  setIsLoadingReport: (loading: boolean) => void;
  clearReport: () => void;
}

export const useReportStore = create<ReportState>()(
  persist(
    (set) => ({
      currentReport: null,
      isLoadingReport: false,
      setCurrentReport: (report) => set({ currentReport: report }),
      setIsLoadingReport: (loading) => set({ isLoadingReport: loading }),
      clearReport: () => set({ currentReport: null }),
    }),
    {
      name: "report-storage",
    },
  ),
);
