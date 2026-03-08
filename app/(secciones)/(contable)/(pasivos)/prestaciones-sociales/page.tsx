"use client";

import { useState, useMemo } from "react";
import DashboardLayout from "@/components/ui/layout/layout";
import { DataTable } from "@/components/shared/dataTable/dataTable";
import { usePharmacyStore } from "@/store/usePharmaciesStore";
import { useApiQuery } from "@/hooks/useApi";
import RegistrarPrestacionModal from "@/features/contable/pasivos/components/prestaciones-sociales/components/RegistrarPrestacionSocialModal";

export default function PrestacionesSocialesPage() {
  const [isAdding, setIsAdding] = useState(false);
  const selectedPharmacy = usePharmacyStore((s) => s.selectedPharmacy);

  // 1. Generar el ID del documento para el periodo actual (como en tu JSON: 2026_03)
  const date = new Date();
  const periodoActual = `${date.getFullYear()}_${String(date.getMonth() + 1).padStart(2, "0")}`;
  const id_doc = selectedPharmacy?.id
    ? `${selectedPharmacy.id}_${periodoActual}`
    : null;

  const { data, isLoading } = useApiQuery<any>(
    ["reporte-mensual", id_doc],
    `/admin/reportes/${id_doc}`,
    { enabled: !!id_doc },
  );

  // 2. CORRECCIÓN DE ACCESO:
  // Según tu JSON: data -> pasivos -> prestaciones_sociales
  const prestacionesData = useMemo(() => {
    return data?.pasivos?.prestaciones_sociales || [];
  }, [data]);

  const total = useMemo(
    () =>
      prestacionesData.reduce(
        (acc: number, curr: any) => acc + (Number(curr.monto) || 0),
        0,
      ),
    [prestacionesData],
  );

  const columns = [
    {
      header: "NOMBRE",
      key: "nombre",
      className:
        "text-[10px] font-black text-[#0061FF] uppercase tracking-tighter py-5 px-10",
    },
    {
      header: "MONTO",
      key: "monto",
      render: (item: any) => (
        <span className="font-bold text-gray-700">
          ${" "}
          {Number(item.monto).toLocaleString(undefined, {
            minimumFractionDigits: 2,
          })}{" "}
          USD
        </span>
      ),
      className: "py-5 px-10 text-right",
    },
  ];

  return (
    <DashboardLayout>
      <div className="p-8 md:p-12 animate-in fade-in duration-500">
        <div className="flex justify-between items-end mb-10">
          <div className="animate-in slide-in-from-left duration-500">
            <h2 className="text-3xl font-black text-gray-800 tracking-tight">
              Prestaciones Sociales
            </h2>
            <p className="text-sm font-bold text-[#0061FF] uppercase tracking-widest mt-1">
              {selectedPharmacy?.name || "Seleccione Farmacia"}
            </p>
          </div>

          <button
            onClick={() => setIsAdding(true)}
            disabled={!selectedPharmacy}
            className="bg-[#0061FF] text-white hover:bg-blue-700 rounded-2xl px-10 py-4 font-bold text-sm shadow-xl shadow-blue-500/20 active:scale-95 transition-all disabled:opacity-50"
          >
            + Agregar Prestación
          </button>
        </div>

        <div className="max-w-2xl bg-white rounded-[32px] shadow-2xl shadow-blue-900/5 border border-gray-50 overflow-hidden">
          <DataTable
            data={prestacionesData}
            columns={columns}
            loading={isLoading}
            emptyTitle="No hay prestaciones sociales"
            emptyDescription="No se encontraron registros para este periodo."
            renderFooter={() => (
              <div className="bg-[#5D7CFF] text-white px-10 py-4 flex justify-between items-center font-black text-xs uppercase tracking-widest">
                <span>Total Acumulado</span>
                <span className="text-base font-black">
                  ${" "}
                  {total.toLocaleString(undefined, {
                    minimumFractionDigits: 2,
                  })}{" "}
                  USD
                </span>
              </div>
            )}
          />
        </div>
      </div>

      <RegistrarPrestacionModal
        isOpen={isAdding}
        onClose={() => setIsAdding(false)}
      />
    </DashboardLayout>
  );
}
