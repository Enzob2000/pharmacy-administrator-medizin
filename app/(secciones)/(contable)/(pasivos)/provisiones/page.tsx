"use client";

import { useState, useMemo, useEffect } from "react";
import DashboardLayout from "@/components/ui/layout/layout";
import { DataTable } from "@/components/shared/dataTable/dataTable";
import RegistrarProvisionModal from "@/features/contable/pasivos/components/provisiones/CrearProvisionModal";
import { usePharmacyStore } from "@/store/usePharmaciesStore";
import { useApiQuery } from "@/hooks/useApi";
import {
  HiOutlineBriefcase,
  HiOutlineSun,
  HiOutlineShieldCheck,
} from "react-icons/hi";
import { CgSpinnerTwo } from "react-icons/cg";
import {
  ReporteFinanciero,
  ItemFinanciero,
} from "@/features/contable/types/activos.constans";

export default function ProvisionesPage() {
  const [isAdding, setIsAdding] = useState(false);
  const [activeTab, setActiveTab] = useState<
    "utilidad" | "vacaciones" | "indemnizacion"
  >("utilidad");
  const [isSwitching, setIsSwitching] = useState(false);

  const selectedPharmacy = usePharmacyStore((s) => s.selectedPharmacy);

  const date = new Date();
  const periodoActual = `${date.getFullYear()}_${String(date.getMonth() + 1).padStart(2, "0")}`;

  const { data, isLoading } = useApiQuery<ReporteFinanciero>(
    ["reporte-mensual", selectedPharmacy?.id, periodoActual],
    `/admin/reportes/${selectedPharmacy?.id}_${periodoActual}`,
    { enabled: !!selectedPharmacy?.id },
  );

  useEffect(() => {
    setIsSwitching(true);
    const timer = setTimeout(() => setIsSwitching(false), 300);
    return () => clearTimeout(timer);
  }, [activeTab]);

  // Extraer listas del reporte (ajustar llaves según tu API)
  const utilidadesData = data?.pasivos?.provisiones_por_pagar.utilidades || [];
  const vacacionesData = data?.pasivos?.provisiones_por_pagar.vacaciones || [];
  const indemnizacionData =
    data?.pasivos?.provisiones_por_pagar.indemnizacion || [];

  const currentData = useMemo(() => {
    if (activeTab === "utilidad") return utilidadesData;
    if (activeTab === "vacaciones") return vacacionesData;
    return indemnizacionData;
  }, [activeTab, utilidadesData, vacacionesData, indemnizacionData]);

  const total = useMemo(
    () =>
      currentData.reduce(
        (sum: number, item: any) => sum + (Number(item.monto) || 0),
        0,
      ),
    [currentData],
  );

  const columns = [
    { header: "COLABORADOR", key: "nombre" },
    {
      header: "MONTO PROVISIONADO",
      key: "monto",
      render: (item: any) => (
        <div className="text-right font-black text-blue-900">
          ${" "}
          {(Number(item.monto) || 0).toLocaleString(undefined, {
            minimumFractionDigits: 2,
          })}
        </div>
      ),
    },
  ];

  return (
    <DashboardLayout>
      <div className="p-8 animate-in fade-in duration-500">
        <div className="flex justify-between items-end mb-8">
          <div>
            <h2 className="text-3xl font-black text-gray-800 tracking-tight">
              Provisiones
            </h2>
            <p className="text-sm font-medium text-blue-500 uppercase tracking-widest">
              {selectedPharmacy?.name}
            </p>
          </div>
          <button
            onClick={() => setIsAdding(true)}
            disabled={!selectedPharmacy}
            className="bg-[#0061FF] text-white hover:bg-blue-700 rounded-2xl px-8 py-3 font-bold text-sm flex items-center gap-2 shadow-lg active:scale-95 transition-all disabled:opacity-50"
          >
            + Nueva Provisión
          </button>
        </div>

        {/* NAVEGACIÓN DE TABS */}
        <div className="flex items-center justify-between mb-6 border-b border-gray-100">
          <div className="flex gap-2">
            <button
              onClick={() => setActiveTab("utilidad")}
              className={`pb-4 px-6 text-sm font-bold transition-all flex items-center gap-2 ${activeTab === "utilidad" ? "text-blue-600 border-b-4 border-blue-600" : "text-gray-400"}`}
            >
              <HiOutlineBriefcase size={20} /> Utilidades (
              {utilidadesData.length})
            </button>
            <button
              onClick={() => setActiveTab("vacaciones")}
              className={`pb-4 px-6 text-sm font-bold transition-all flex items-center gap-2 ${activeTab === "vacaciones" ? "text-blue-600 border-b-4 border-blue-600" : "text-gray-400"}`}
            >
              <HiOutlineSun size={20} /> Vacaciones ({vacacionesData.length})
            </button>
            <button
              onClick={() => setActiveTab("indemnizacion")}
              className={`pb-4 px-6 text-sm font-bold transition-all flex items-center gap-2 ${activeTab === "indemnizacion" ? "text-blue-600 border-b-4 border-blue-600" : "text-gray-400"}`}
            >
              <HiOutlineShieldCheck size={20} /> Indemnización (
              {indemnizacionData.length})
            </button>
          </div>
          {(isSwitching || isLoading) && (
            <CgSpinnerTwo
              className="animate-spin text-blue-600 mr-4"
              size={24}
            />
          )}
        </div>

        <div className="max-w-2xl bg-white rounded-3xl shadow-2xl shadow-blue-900/5 border border-gray-50 overflow-hidden relative">
          <div
            className={`${isSwitching ? "opacity-30" : "opacity-100"} transition-opacity duration-300`}
          >
            <DataTable
              data={currentData}
              columns={columns}
              loading={isLoading}
              renderFooter={() => (
                <div className="flex justify-between items-center px-8 py-5 bg-[#0061FF] text-white font-bold text-lg">
                  <span className="text-xs uppercase opacity-80 tracking-widest">
                    Total Provisiones
                  </span>
                  <span>
                    ${" "}
                    {total.toLocaleString(undefined, {
                      minimumFractionDigits: 2,
                    })}
                  </span>
                </div>
              )}
            />
          </div>
        </div>
      </div>

      <RegistrarProvisionModal
        isOpen={isAdding}
        onClose={() => setIsAdding(false)}
      />
    </DashboardLayout>
  );
}
