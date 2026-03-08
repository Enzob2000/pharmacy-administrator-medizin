"use client";

import { useState, useMemo } from "react";
import DashboardLayout from "@/components/ui/layout/layout";
import { DataTable } from "@/components/shared/dataTable/dataTable";
import CrearActivoDepreciableModal from "@/features/contable/activos/components/activos-depreciables/CrearActivoDepreciableModal";
import { usePharmacyStore } from "@/store/usePharmaciesStore";
import { useApiQuery } from "@/hooks/useApi";
import {
  ReporteFinanciero,
  ItemFinanciero,
} from "@/features/contable/types/activos.constans";
import { RiAddLine } from "react-icons/ri";
import { PageHeader } from "@/components/shared/layout/PageHeader";

export default function ActivosDepreciablesPage() {
  const [isAdding, setIsAdding] = useState(false);
  const selectedPharmacy = usePharmacyStore((s) => s.selectedPharmacy);

  // Periodo actual con guion bajo
  const date = new Date();
  const periodoActual = `${date.getFullYear()}_${String(date.getMonth() + 1).padStart(2, "0")}`;
  const id_doc = selectedPharmacy?.id;

  const { data, isLoading } = useApiQuery<ReporteFinanciero>(
    ["reporte-mensual", id_doc, periodoActual],
    `/admin/reportes/${id_doc}_${periodoActual}`,
    { enabled: !!id_doc },
  );

  const depreciables = useMemo(() => {
    return data?.activos?.activos_depreciables || [];
  }, [data]);

  const columns = [
    { header: "ACTIVO", key: "nombre", align: "left" as const },
    {
      header: "COSTO ADQUISICIÓN",
      key: "costo",
      align: "right" as const,
      render: (item: ItemFinanciero) => (
        <div className="font-bold text-gray-600">
          ${" "}
          {(item.costo ?? 0).toLocaleString(undefined, {
            minimumFractionDigits: 2,
          })}
        </div>
      ),
    },
    {
      header: "DEPRECIACIÓN ANUAL",
      key: "depreciacion_anual",
      align: "right" as const,
      render: (item: any) => (
        <div className="text-gray-600 font-bold">
          ${" "}
          {Number(item.depreciacion_anual || 0).toLocaleString(undefined, {
            minimumFractionDigits: 2,
          })}
        </div>
      ),
    },
  ];

  const totalAdquisicion = useMemo(() => {
    return depreciables.reduce(
      (acc: number, curr: any) => acc + (Number(curr.costo) || 0),
      0,
    );
  }, [depreciables]);

  const totalDepreciacion = useMemo(() => {
    return depreciables.reduce(
      (acc: number, curr: any) => acc + (Number(curr.depreciacion_anual) || 0),
      0,
    );
  }, [depreciables]);

  return (
    <DashboardLayout>
      <div className="p-8 md:p-12 animate-in fade-in duration-500">
        <PageHeader
          title="Activos Depreciables"
          pharmacyName={selectedPharmacy?.name}
        >
          <button
            onClick={() => setIsAdding(true)}
            disabled={!selectedPharmacy}
            className="group bg-[#0061FF] text-white hover:bg-blue-700 rounded-2xl px-10 py-4 font-bold text-sm flex items-center gap-3 shadow-lg hover:shadow-blue-200 transition-all active:scale-95 disabled:opacity-50"
          >
            <RiAddLine
              className="group-hover:rotate-90 transition-transform duration-300"
              size={20}
            />
            Agregar Activo
          </button>
        </PageHeader>

        <div className="max-w-5xl bg-white rounded-[3rem] shadow-[0_40px_100px_rgba(0,0,0,0.04)] border border-gray-100/50 overflow-hidden backdrop-blur-sm">
          <DataTable
            data={depreciables}
            columns={columns}
            loading={isLoading}
            emptyTitle="No hay activos depreciables"
            emptyDescription="Registre activos que pierden valor con el tiempo aquí."
            renderFooter={() => (
              <div className="bg-[#5D7CFF] text-white px-12 py-5 flex justify-between items-center relative overflow-hidden">
                <div className="relative z-10">
                  <span className="text-[11px] font-black uppercase tracking-[0.2em]">
                    TOTALES ACTIVOS DEPRECIABLES
                  </span>
                </div>
                <div className="flex gap-16 text-right relative z-10">
                  <div>
                    <span className="text-[10px] font-black uppercase tracking-widest opacity-70 block mb-1">
                      Total Adquisición
                    </span>
                    <span className="text-xl font-black tracking-tight">
                      ${" "}
                      {totalAdquisicion.toLocaleString(undefined, {
                        minimumFractionDigits: 2,
                      })}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] font-black uppercase tracking-widest opacity-70 block mb-1">
                      Total Depreciación
                    </span>
                    <span className="text-xl font-black tracking-tight">
                      ${" "}
                      {totalDepreciacion.toLocaleString(undefined, {
                        minimumFractionDigits: 2,
                      })}
                    </span>
                  </div>
                </div>
              </div>
            )}
          />
        </div>
      </div>

      <CrearActivoDepreciableModal
        isOpen={isAdding}
        onClose={() => setIsAdding(false)}
      />
    </DashboardLayout>
  );
}
