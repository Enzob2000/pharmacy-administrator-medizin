"use client";

import { useState, useMemo, useEffect } from "react";
import DashboardLayout from "@/components/ui/layout/layout";
import { DataTable } from "@/components/shared/dataTable/dataTable";
import RegistrarImpuestoModal from "@/features/contable/pasivos/components/impuestos/CrearImpuestoModal";
import { usePharmacyStore } from "@/store/usePharmaciesStore";
import { useApiQuery } from "@/hooks/useApi";
import { HiOutlineDocumentText } from "react-icons/hi";
import { CgSpinnerTwo } from "react-icons/cg";
import { ReporteFinanciero } from "@/features/contable/types/activos.constans";

export default function ImpuestosPage() {
  const [isAdding, setIsAdding] = useState(false);
  const [isSwitching, setIsSwitching] = useState(false);

  const selectedPharmacy = usePharmacyStore((s) => s.selectedPharmacy);

  const date = new Date();
  const periodoActual = `${date.getFullYear()}_${String(date.getMonth() + 1).padStart(2, "0")}`;

  const { data, isLoading } = useApiQuery<ReporteFinanciero>(
    ["reporte-mensual", selectedPharmacy?.id, periodoActual],
    `/admin/reportes/${selectedPharmacy?.id}_${periodoActual}`,
    { enabled: !!selectedPharmacy?.id },
  );

  const impuestosData = useMemo(
    () => data?.pasivos?.impuestos_por_pagar || [],
    [data],
  );

  const total = useMemo(
    () =>
      impuestosData.reduce(
        (sum: number, item: any) => sum + (Number(item.monto) || 0),
        0,
      ),
    [impuestosData],
  );

  const columns = [
    { header: "DESCRIPCIÓN", key: "nombre" },
    {
      header: "MONTO A PAGAR",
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
          <div className="animate-in slide-in-from-left duration-500">
            <h2 className="text-3xl font-black text-gray-800 tracking-tight">
              Impuestos por Pagar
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
            + Nuevo Impuesto
          </button>
        </div>

        <div className="max-w-2xl bg-white rounded-3xl shadow-2xl shadow-blue-900/5 border border-gray-50 overflow-hidden relative">
          <DataTable
            data={impuestosData}
            columns={columns}
            loading={isLoading}
            renderFooter={() => (
              <div className="flex justify-between items-center px-8 py-5 bg-[#0061FF] text-white font-bold text-lg">
                <span className="text-xs uppercase opacity-80 tracking-widest">
                  Total Impuestos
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

      {/* Asumiendo que existe o se creará este modal, si no, se puede usar uno genérico */}
      <RegistrarImpuestoModal
        isOpen={isAdding}
        onClose={() => setIsAdding(false)}
      />
    </DashboardLayout>
  );
}
