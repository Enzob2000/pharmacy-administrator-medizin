"use client";

import { useState, useMemo } from "react";
import { DataTable } from "@/components/shared/dataTable/dataTable";
import DashboardLayout from "@/components/ui/layout/layout";
import { columnsCapital } from "@/features/contable/patrimonio/types/patrimonio.constans";
import { RegistrarPatrimonioModal } from "@/features/contable/patrimonio/components/RegistrarPatrimonioModal";
import { usePharmacyStore } from "@/store/usePharmaciesStore";
import { useApiQuery } from "@/hooks/useApi";
import { ReporteFinanciero } from "@/features/contable/types/activos.constans";
import { PageHeader } from "@/components/shared/layout/PageHeader";

export default function CapitalNegocioPage() {
  const [isAdding, setIsAdding] = useState(false);
  const selectedPharmacy = usePharmacyStore((s) => s.selectedPharmacy);

  // 1. Generar periodo y ID del documento (ID_YYYY_MM)
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const periodoActual = `${year}_${month}`;

  const cleanId = selectedPharmacy?.id?.split(":")[1] || selectedPharmacy?.id;
  const id_doc = cleanId ? `${cleanId}_${periodoActual}` : null;

  // 2. Llamada al API del reporte mensual
  const { data, isLoading } = useApiQuery<ReporteFinanciero>(
    ["reporte-mensual", id_doc],
    `/admin/reportes/${id_doc}`,
    { enabled: !!id_doc },
  );

  // 3. Extraer la data de capital desde patrimonio
  const capitalData = useMemo(() => {
    // Ajustar 'capital' según como venga en tu interfaz de ReporteFinanciero
    return data?.patrimonio?.capital_del_negocio || [];
  }, [data]);

  // 4. Calcular total dinámico
  const total = useMemo(() => {
    return (capitalData as any[]).reduce(
      (acc: number, curr: any) => acc + (curr.monto || 0),
      0,
    );
  }, [capitalData]);

  const renderFooter = () => (
    <div className="bg-[#5D7CFF] text-white font-semibold grid grid-cols-2 items-center text-sm uppercase tracking-widest text-center py-4 shadow-inner">
      <div className="border-r border-blue-400 font-black">TOTAL CAPITAL</div>
      <div className="font-black text-lg">
        ${" "}
        {total.toLocaleString(undefined, {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        })}{" "}
        USD
      </div>
    </div>
  );

  return (
    <DashboardLayout>
      <div className="p-8 md:p-12 animate-in fade-in duration-700">
        <PageHeader
          title="Capital del Negocio"
          pharmacyName={selectedPharmacy?.name}
        >
          <button
            onClick={() => setIsAdding(true)}
            disabled={!selectedPharmacy}
            className="group relative bg-gradient-to-br from-[#0061FF] to-[#60EFFF] text-white rounded-2xl px-10 py-5 font-black text-xs uppercase tracking-[0.2em] shadow-[0_20px_40px_rgba(0,97,255,0.3)] hover:shadow-[0_25px_50px_rgba(0,97,255,0.4)] active:scale-95 transition-all duration-300 disabled:opacity-50 overflow-hidden"
          >
            <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
            <span className="relative flex items-center gap-3">
              <span className="text-xl">+</span> Agregar Capital
            </span>
          </button>
        </PageHeader>

        <div className="max-w-5xl bg-white rounded-[3rem] shadow-[0_40px_100px_rgba(0,0,0,0.04)] border border-gray-100/50 overflow-hidden backdrop-blur-sm">
          <DataTable
            data={capitalData as any[]}
            columns={columnsCapital}
            loading={isLoading}
            emptyTitle="No hay capital registrado"
            emptyDescription="Comience agregando el capital inicial o aportes para este periodo."
            renderFooter={() => (
              <div className="bg-gradient-to-r from-[#5D7CFF] to-[#0061FF] text-white px-12 py-8 flex justify-between items-center relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -mr-32 -mt-32" />
                <div className="relative z-10">
                  <span className="text-[10px] font-black uppercase tracking-[0.4em] opacity-80 block mb-1">
                    Balance Acumulado
                  </span>
                  <span className="text-sm font-bold opacity-60 uppercase tracking-widest">
                    Total Capital Social
                  </span>
                </div>
                <div className="text-right relative z-10">
                  <span className="text-3xl font-black tracking-tighter">
                    ${" "}
                    {total.toLocaleString(undefined, {
                      minimumFractionDigits: 2,
                    })}
                  </span>
                  <span className="text-sm font-bold ml-2 opacity-80">USD</span>
                </div>
              </div>
            )}
          />
        </div>

        <RegistrarPatrimonioModal
          isOpen={isAdding}
          onClose={() => setIsAdding(false)}
        />
      </div>
    </DashboardLayout>
  );
}
