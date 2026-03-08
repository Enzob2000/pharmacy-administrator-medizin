"use client";

import { useState, useMemo } from "react";
import DashboardLayout from "@/components/ui/layout/layout";
import { DataTable } from "@/components/shared/dataTable/dataTable";
import RegistrarGastoBancarioModal from "@/features/contable/gastos/components/bancarios/RegistrarGastoBancarioModal";
import { usePharmacyStore } from "@/store/usePharmaciesStore";
import { useApiQuery } from "@/hooks/useApi";
import {
  ReporteFinanciero,
  ItemFinanciero,
} from "@/features/contable/types/activos.constans";

export default function GastosBancariosPage() {
  const [isAdding, setIsAdding] = useState(false);
  const selectedPharmacy = usePharmacyStore((s) => s.selectedPharmacy);

  const date = new Date();
  const periodoActual = `${date.getFullYear()}_${String(date.getMonth() + 1).padStart(2, "0")}`;

  const { data, isLoading } = useApiQuery<ReporteFinanciero>(
    ["reporte-mensual", selectedPharmacy?.id, periodoActual],
    `/admin/reportes/${selectedPharmacy?.id}_${periodoActual}`,
    { enabled: !!selectedPharmacy?.id },
  );

  // Extraer data del reporte mensual (ajusta estas rutas según tu JSON real)
  const comisionesData = data?.gastos?.bancarios.comisiones || [];
  const interesesData = data?.gastos?.bancarios.intereses || [];

  const totalComisiones = useMemo(
    () =>
      comisionesData.reduce(
        (sum: number, item: any) => sum + (item.monto || 0),
        0,
      ),
    [comisionesData],
  );
  const totalIntereses = useMemo(
    () =>
      interesesData.reduce(
        (sum: number, item: any) => sum + (item.monto || 0),
        0,
      ),
    [interesesData],
  );

  const columns = [
    { header: "NOMBRE DEL BANCO", key: "banco" },
    {
      header: "MONTO",
      key: "monto",
      render: (item: any) => (
        <div className="text-right font-bold text-gray-600">
          {(item.monto || 0).toLocaleString(undefined, {
            minimumFractionDigits: 2,
          })}{" "}
          USD
        </div>
      ),
    },
  ];

  const renderFooter = (total: number) => (
    <div className="flex justify-between items-center px-6 py-2 bg-[#0061FF] text-white rounded-b-xl">
      <span className="text-[11px] font-black uppercase tracking-widest">
        Total
      </span>
      <span className="text-[14px] font-bold">
        {total.toLocaleString(undefined, { minimumFractionDigits: 2 })} USD
      </span>
    </div>
  );

  return (
    <DashboardLayout>
      <div className="p-8 animate-in fade-in duration-500">
        <div className="flex justify-between items-end mb-8">
          <div className="animate-in slide-in-from-left duration-500">
            <h2 className="text-3xl font-black text-gray-800 tracking-tight">
              Gastos Bancarios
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
            + Agregar Gasto
          </button>
        </div>

        <div className="space-y-12">
          <div className="max-w-xl">
            <h3 className="text-sm font-bold text-gray-700 mb-4">Comisiones</h3>
            <div className="bg-white rounded-3xl shadow-2xl shadow-blue-900/5 border border-gray-50 overflow-hidden relative">
              <DataTable
                data={comisionesData}
                columns={columns}
                renderFooter={() => renderFooter(totalComisiones)}
                loading={isLoading}
              />
            </div>
          </div>

          <div className="max-w-xl">
            <h3 className="text-sm font-bold text-gray-700 mb-4">Intereses</h3>
            <div className="bg-white rounded-3xl shadow-2xl shadow-blue-900/5 border border-gray-50 overflow-hidden relative">
              <DataTable
                data={interesesData}
                columns={columns}
                renderFooter={() => renderFooter(totalIntereses)}
                loading={isLoading}
              />
            </div>
          </div>
        </div>
      </div>

      <RegistrarGastoBancarioModal
        isOpen={isAdding}
        onClose={() => setIsAdding(false)}
      />
    </DashboardLayout>
  );
}
