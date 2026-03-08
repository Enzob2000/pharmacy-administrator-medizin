"use client";

import { useState, useMemo } from "react";
import DashboardLayout from "@/components/ui/layout/layout";
import { DataTable } from "@/components/shared/dataTable/dataTable";
import RegistrarServicioPagarModal from "@/features/contable/pasivos/components/servicioPagar/CrearServicioPagarModal";
import { usePharmacyStore } from "@/store/usePharmaciesStore";
import { useApiQuery } from "@/hooks/useApi";
import { HiOutlineClock, HiCheckCircle } from "react-icons/hi";

export default function ServicioPagarPage() {
  const [isAdding, setIsAdding] = useState(false);
  const [activeTab, setActiveTab] = useState<"pendientes" | "pagados">(
    "pendientes",
  );

  const selectedPharmacy = usePharmacyStore((s) => s.selectedPharmacy);

  const date = new Date();
  const periodoActual = `${date.getFullYear()}_${String(date.getMonth() + 1).padStart(2, "0")}`;

  const { data, isLoading } = useApiQuery<any>(
    ["reporte-mensual", selectedPharmacy?.id, periodoActual],
    `/admin/reportes/${selectedPharmacy?.id}_${periodoActual}`,
    { enabled: !!selectedPharmacy?.id },
  );

  const serviciosRaw = data?.pasivos?.servicios_por_pagar || [];

  // Filtrado por Tabs
  const pendientes = useMemo(
    () => serviciosRaw.filter((s: any) => !s.pagado),
    [serviciosRaw],
  );
  const pagados = useMemo(
    () => serviciosRaw.filter((s: any) => s.pagado),
    [serviciosRaw],
  );

  const currentData = activeTab === "pendientes" ? pendientes : pagados;
  const totalCosto = useMemo(
    () =>
      currentData.reduce(
        (sum: number, item: any) => sum + (item.monto || 0),
        0,
      ),
    [currentData],
  );

  const columns = [
    {
      header: "NOMBRE",
      key: "nombre",
      render: (item: any) => (
        <div className="flex items-center gap-2 font-medium">{item.nombre}</div>
      ),
    },
    {
      header: "COSTO",
      key: "monto",
      render: (item: any) => (
        <div className="text-right font-black text-blue-900">
          ${" "}
          {(item.monto || 0).toLocaleString(undefined, {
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
          <div className="animate-in slide-in-from-left duration-500">
            <h2 className="text-3xl font-black text-gray-800 tracking-tight">
              Servicios por Pagar
            </h2>
            <p className="text-sm font-medium text-blue-500 uppercase tracking-widest flex items-center gap-2">
              <span className="opacity-70">Farmacia:</span>{" "}
              {selectedPharmacy?.name || "Sin farmacia seleccionada"}
            </p>
          </div>
          <button
            onClick={() => setIsAdding(true)}
            disabled={!selectedPharmacy}
            className="bg-[#0061FF] text-white hover:bg-blue-700 rounded-2xl px-8 py-3 font-bold text-sm flex items-center gap-2 shadow-lg active:scale-95 transition-all disabled:opacity-50"
          >
            + Agregar Servicio
          </button>
        </div>

        {/* Tabs */}
        <div className="flex items-center justify-between mb-6 border-b border-gray-100">
          <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-hide whitespace-nowrap">
            <button
              onClick={() => setActiveTab("pendientes")}
              className={`pb-4 px-4 text-sm font-bold transition-all flex items-center gap-2 ${
                activeTab === "pendientes"
                  ? "text-blue-600 border-b-4 border-blue-600"
                  : "text-gray-400 hover:text-gray-600"
              }`}
            >
              <HiOutlineClock size={18} /> Por Pagar ({pendientes.length})
            </button>
            <button
              onClick={() => setActiveTab("pagados")}
              className={`pb-4 px-4 text-sm font-bold transition-all flex items-center gap-2 ${
                activeTab === "pagados"
                  ? "text-blue-600 border-b-4 border-blue-600"
                  : "text-gray-400 hover:text-gray-600"
              }`}
            >
              <HiCheckCircle size={18} /> Pagados ({pagados.length})
            </button>
          </div>
        </div>

        <div className="max-w-2xl bg-white rounded-3xl shadow-2xl shadow-blue-900/5 border border-gray-50 overflow-hidden relative">
          <DataTable
            data={currentData}
            columns={columns}
            loading={isLoading}
            renderFooter={() => (
              <div
                className={`flex justify-between items-center px-8 py-5 text-white font-bold text-lg ${activeTab === "pendientes" ? "bg-[#0061FF]" : "bg-emerald-500"}`}
              >
                <span className="text-xs uppercase opacity-80 tracking-widest">
                  Total {activeTab}
                </span>
                <span>
                  ${" "}
                  {totalCosto.toLocaleString(undefined, {
                    minimumFractionDigits: 2,
                  })}
                </span>
              </div>
            )}
          />
        </div>
      </div>

      <RegistrarServicioPagarModal
        isOpen={isAdding}
        onClose={() => setIsAdding(false)}
      />
    </DashboardLayout>
  );
}
