"use client";

import { useState, useMemo } from "react";
import { DataTable } from "@/components/shared/dataTable/dataTable";
import DashboardLayout from "@/components/ui/layout/layout";
import CrearGastoConstitucionModal from "@/features/contable/activos/components/gastos-constitucion/RegistrarGastoConstitucionModal";
import { useApiQuery } from "@/hooks/useApi";
import { usePharmacyStore } from "@/store/usePharmaciesStore";
import {
  ReporteFinanciero,
  ItemFinanciero,
} from "@/features/contable/types/activos.constans";
import { PageHeader } from "@/components/shared/layout/PageHeader";
import { RiAddLine } from "react-icons/ri";

const COLUMNS = [
  { header: "NOMBRE", key: "nombre" },
  {
    header: "COSTO",
    key: "costo",
    render: (item: any) => `${item.costo} USD`,
  },
];

export default function GastosConstitucionPage() {
  const [isAdding, setIsAdding] = useState(false);
  const selectedPharmacy = usePharmacyStore((s) => s.selectedPharmacy);

  // 1. Generar periodo para la consulta (YYYY-MM)
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const periodoActual = `${year}_${month}`;

  // Robustecimiento de ID para evitar prefijos si existen
  const cleanId = selectedPharmacy?.id?.split(":")[1] || selectedPharmacy?.id;
  const id_doc = cleanId ? `${cleanId}_${periodoActual}` : null;

  // 2. Llamada al API (Abarca todo el JSON)
  const { data, isLoading, error, refetch } = useApiQuery<ReporteFinanciero>(
    ["reporte-mensual", id_doc],
    `/admin/reportes/${id_doc}`,
    { enabled: !!id_doc },
  );

  // 3. Extraer solo lo que necesitamos (Gastos Constitucion)
  const gastos_cons = useMemo(() => {
    return data?.activos?.gastos_constitucion || [];
  }, [data]);

  // 4. Calcular total dinámico
  const totalCosto = useMemo(() => {
    return gastos_cons.reduce((sum, item) => sum + (item.costo || 0), 0);
  }, [gastos_cons]);

  return (
    <DashboardLayout>
      <div className="p-8 md:p-12 animate-in fade-in duration-500">
        <PageHeader
          title="Gastos Constitución"
          pharmacyName={selectedPharmacy?.name}
        >
          <button
            onClick={() => setIsAdding(true)}
            disabled={!selectedPharmacy}
            className="bg-[#0061FF] text-white rounded-2xl px-10 py-4 font-bold flex items-center gap-3 shadow-xl active:scale-95"
          >
            <RiAddLine
              className="group-hover:rotate-90 transition-transform duration-300"
              size={22}
            />
            Agregar Gasto
          </button>
        </PageHeader>

        <div className="max-w-3xl bg-white rounded-[3rem] shadow-[0_40px_100px_rgba(0,0,0,0.04)] border border-gray-100/50 overflow-hidden backdrop-blur-sm">
          <DataTable
            data={gastos_cons}
            columns={COLUMNS}
            loading={isLoading}
            renderFooter={() => (
              <div className="bg-[#5D7CFF] text-white px-12 py-5 flex justify-between items-center relative overflow-hidden">
                <div className="relative z-10">
                  <span className="text-[11px] font-black uppercase tracking-[0.2em]">
                    TOTALES GASTOS CONSTITUCIÓN
                  </span>
                </div>
                <div className="text-right relative z-10">
                  <span className="text-lg font-black tracking-tight">
                    ${" "}
                    {totalCosto.toLocaleString(undefined, {
                      minimumFractionDigits: 2,
                    })}{" "}
                    USD
                  </span>
                </div>
              </div>
            )}
          />
        </div>
      </div>

      <CrearGastoConstitucionModal
        isOpen={isAdding}
        onClose={() => setIsAdding(false)}
      />
    </DashboardLayout>
  );
}
