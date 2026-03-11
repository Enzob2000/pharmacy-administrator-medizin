"use client";

import { useState, useMemo } from "react";
import { DataTable } from "@/components/shared/dataTable/dataTable";
import DashboardLayout from "@/components/ui/layout/layout";
import { columnsOtrosIngresos } from "@/features/contable/ingresos/types/ingresos.constans";
import { RegistrarFinancieroModal } from "@/features/contable/ingresos/components/RegistrarFinancieroModal";
import { usePharmacyStore } from "@/store/usePharmaciesStore";
import { useApiQuery } from "@/hooks/useApi";
import { RiAddLine } from "react-icons/ri";
import { ReporteFinanciero } from "@/features/contable/types/activos.constans";
import { PageHeader } from "@/components/shared/layout/PageHeader";

export default function OtrosIngresosPage() {
  const [isAdding, setIsAdding] = useState(false);
  const selectedPharmacy = usePharmacyStore((s) => s.selectedPharmacy);

  // 1. Generar ID del documento (ID_YYYY_MM) para el periodo actual
  const date = new Date();
  const periodoActual = `${date.getFullYear()}_${String(date.getMonth() + 1).padStart(2, "0")}`;
  const id_doc = selectedPharmacy?.id
    ? `${selectedPharmacy.id}_${periodoActual}`
    : null;

  // 2. Consumo de API real
  const { data, isLoading } = useApiQuery<ReporteFinanciero>(
    ["reporte-ingresos", id_doc],
    `/admin/reportes/${id_doc}_${periodoActual}/pasivos/impuesto`,
    { enabled: !!id_doc },
  );

  console.log("DATA", JSON.stringify(data, null, 2));

  // 3. Extraer la data específica del JSON
  const otrosIngresosData = useMemo(() => {
    return data?.ingresos.otros_ingresos || [];
  }, [data]);

  // 4. Cálculo de total dinámico
  const total = useMemo(() => {
    return otrosIngresosData.reduce(
      (acc: number, curr: any) => acc + (Number(curr.monto) || 0),
      0,
    );
  }, [otrosIngresosData]);

  return (
    <DashboardLayout>
      <div className="p-8 md:p-12 animate-in fade-in duration-700">
        <PageHeader
          title="Otros Ingresos"
          pharmacyName={selectedPharmacy?.name}
        >
          <button
            onClick={() => setIsAdding(true)}
            disabled={!selectedPharmacy}
            className="group relative bg-[#0061FF] text-white hover:bg-blue-700 rounded-2xl px-10 py-4 font-bold text-sm flex items-center gap-3 shadow-lg hover:shadow-blue-200 transition-all active:scale-95 disabled:opacity-50"
          >
            <RiAddLine
              className="group-hover:rotate-90 transition-transform duration-300"
              size={20}
            />
            Agregar Ingreso
          </button>
        </PageHeader>

        {/* Contenedor Premium con bordes redondeados consistentes */}
        <div className="max-w-4xl bg-white rounded-[3rem] shadow-[0_40px_100px_rgba(0,0,0,0.04)] border border-gray-100/50 overflow-hidden backdrop-blur-sm">
          <DataTable
            data={otrosIngresosData}
            columns={columnsOtrosIngresos}
            loading={isLoading}
            emptyTitle="No se encontraron otros ingresos"
            emptyDescription="No hay registros para este periodo fiscal."
            renderFooter={() => (
              <div className="bg-[#5D7CFF] text-white px-12 py-5 flex justify-between items-center relative overflow-hidden">
                <div className="relative z-10">
                  <span className="text-[11px] font-black uppercase tracking-[0.2em]">
                    TOTAL OTROS INGRESOS
                  </span>
                </div>
                <div className="text-right relative z-10">
                  <span className="text-lg font-black tracking-tight">
                    ${" "}
                    {total.toLocaleString(undefined, {
                      minimumFractionDigits: 2,
                    })}{" "}
                    USD
                  </span>
                </div>
              </div>
            )}
          />
        </div>

        <RegistrarFinancieroModal
          isOpen={isAdding}
          onClose={() => setIsAdding(false)}
          type="ingreso"
        />
      </div>
    </DashboardLayout>
  );
}
