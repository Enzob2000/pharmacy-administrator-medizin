"use client";

import { useState, useMemo } from "react";
import { DataTable } from "@/components/shared/dataTable/dataTable";
import DashboardLayout from "@/components/ui/layout/layout";
import { columnsDescuentos } from "@/features/contable/ingresos/types/ingresos.constans";
import { RegistrarFinancieroModal } from "@/features/contable/ingresos/components/RegistrarFinancieroModal";
import { usePharmacyStore } from "@/store/usePharmaciesStore";
import { useApiQuery } from "@/hooks/useApi";
import { RiAddLine } from "react-icons/ri";
import { useAccountant } from "@/features/contable/hooks/useAccountant";
import { PageHeader } from "@/components/shared/layout/PageHeader";

export default function DescuentosPage() {
  const [isAdding, setIsAdding] = useState(false);
  const selectedPharmacy = usePharmacyStore((s) => s.selectedPharmacy);

  const date = new Date();
  const periodoActual = `${date.getFullYear()}_${String(date.getMonth() + 1).padStart(2, "0")}`;
  const cleanId = selectedPharmacy?.id?.split(":")[1] || selectedPharmacy?.id;
  const id_doc = cleanId ? `${cleanId}_${periodoActual}` : "";

  // 2. New Unified Hook
  const { useMovements } = useAccountant(id_doc);

  const { data: movements = [], isLoading } = useMovements(
    "Ingreso",
    "Descuentos",
  );

  const descuentosData = movements;

  const total = useMemo(() => {
    return descuentosData.reduce(
      (acc: number, curr: any) => acc + (Number(curr.monto) || 0),
      0,
    );
  }, [descuentosData]);

  return (
    <DashboardLayout>
      <div className="p-8 md:p-12 animate-in fade-in duration-700">
        <PageHeader title="Descuentos" pharmacyName={selectedPharmacy?.name}>
          <button
            onClick={() => setIsAdding(true)}
            disabled={!selectedPharmacy}
            className="group relative bg-[#0061FF] text-white hover:bg-blue-700 rounded-2xl px-10 py-4 font-bold text-sm flex items-center gap-3 shadow-lg hover:shadow-blue-200 transition-all active:scale-95 disabled:opacity-50"
          >
            <RiAddLine
              className="group-hover:rotate-90 transition-transform duration-300"
              size={20}
            />
            Agregar Descuento
          </button>
        </PageHeader>

        <div className="max-w-4xl bg-white rounded-[3rem] shadow-[0_40px_100px_rgba(0,0,0,0.04)] border border-gray-100/50 overflow-hidden backdrop-blur-sm">
          <DataTable
            data={descuentosData}
            columns={columnsDescuentos}
            loading={isLoading}
            emptyTitle="No se encontraron descuentos"
            emptyDescription="No hay registros para este periodo fiscal."
            renderFooter={() => (
              <div className="bg-[#FB7185] text-white px-12 py-5 flex justify-between items-center relative overflow-hidden">
                <div className="relative z-10">
                  <span className="text-[11px] font-black uppercase tracking-[0.2em]">
                    TOTAL DESCUENTOS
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
          type="descuento"
        />
      </div>
    </DashboardLayout>
  );
}
