"use client";

import { useState, useMemo } from "react";
import { DataTable } from "@/components/shared/dataTable/dataTable";
import DashboardLayout from "@/components/ui/layout/layout";
import { columnsResultados } from "@/features/contable/patrimonio/types/patrimonio.constans";
import { RegistrarResultadoModal } from "@/features/contable/patrimonio/components/RegistrarResultadoModal";
import { usePharmacyStore } from "@/store/usePharmaciesStore";
import { useApiQuery } from "@/hooks/useApi";
import { ReporteFinanciero } from "@/features/contable/types/activos.constans";
import { PageHeader } from "@/components/shared/layout/PageHeader";

export default function ResultadosAnterioresPage() {
  const [isAdding, setIsAdding] = useState(false);
  const selectedPharmacy = usePharmacyStore((s) => s.selectedPharmacy);

  // 1. Generar periodo y ID del documento (ID_YYYY_MM)
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const periodoActual = `${year}_${month}`;

  const cleanId = selectedPharmacy?.id?.split(":")[1] || selectedPharmacy?.id;
  const id_doc = cleanId ? `${cleanId}_${periodoActual}` : null;

  // 2. Llamada al API
  const { data, isLoading } = useApiQuery<ReporteFinanciero>(
    ["reporte-mensual", id_doc],
    `/admin/reportes/${id_doc}`,
    { enabled: !!id_doc },
  );

  // 3. Extraer data de resultados anteriores
  const resultadosData = useMemo(() => {
    return data?.patrimonio?.resultados_anteriores || [];
  }, [data]);

  // // console.log(resultadosData);

  return (
    <DashboardLayout>
      <div className="p-8 md:p-12 animate-in fade-in duration-700">
        <PageHeader
          title="Resultados Anteriores"
          pharmacyName={selectedPharmacy?.name}
        >
          <button
            onClick={() => setIsAdding(true)}
            disabled={!selectedPharmacy}
            className="group relative bg-gradient-to-br from-[#0061FF] to-[#60EFFF] text-white rounded-2xl px-10 py-5 font-black text-xs uppercase tracking-[0.2em] shadow-[0_20px_40px_rgba(0,97,255,0.3)] hover:shadow-[0_25px_50px_rgba(0,97,255,0.4)] active:scale-95 transition-all duration-300 disabled:opacity-50 overflow-hidden"
          >
            <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
            <span className="relative flex items-center gap-3">
              <span className="text-xl">+</span> Agregar Resultado
            </span>
          </button>
        </PageHeader>

        <div className="max-w-5xl bg-white rounded-[3rem] shadow-[0_40px_100px_rgba(0,0,0,0.04)] border border-gray-100/50 overflow-hidden backdrop-blur-sm">
          <DataTable
            data={resultadosData as any[]}
            columns={columnsResultados}
            loading={isLoading}
            emptyTitle="No hay resultados históricos"
            emptyDescription="Aquí aparecerán los saldos de los ejercicios de años anteriores."
            itemsPerPage={10}
          />
        </div>
      </div>

      <RegistrarResultadoModal
        isOpen={isAdding}
        onClose={() => setIsAdding(false)}
      />
    </DashboardLayout>
  );
}
