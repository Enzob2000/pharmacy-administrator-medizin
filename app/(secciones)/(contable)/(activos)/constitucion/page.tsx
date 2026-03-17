"use client";

import { useState, useMemo } from "react";
import { DataTable } from "@/components/shared/dataTable/dataTable";
import DashboardLayout from "@/components/ui/layout/layout";
import CrearGastoConstitucionModal from "@/features/contable/activos/components/gastos-constitucion/RegistrarGastoConstitucionModal";
import { useAccountant } from "@/features/contable/hooks/useAccountant";
import { usePharmacyStore } from "@/store/usePharmaciesStore";
import { PageHeader } from "@/components/shared/layout/PageHeader";
import { RiAddLine } from "react-icons/ri";

const COLUMNS = [
  {
    header: "NOMBRE DEL GASTO",
    key: "nombre",
    align: "left" as const,
    headerClassName:
      "text-left px-10 text-[10px] font-black text-white uppercase tracking-widest w-[60%]",
    className: "text-left px-10 py-6 w-[60%]",
    render: (item: any) => (
      <span className="font-bold text-gray-800 text-xs uppercase">
        {item.nombre}
      </span>
    ),
  },
  {
    header: "COSTO TOTAL (USD)",
    key: "costo",
    align: "right" as const,
    headerClassName:
      "text-right px-10 text-[10px] font-black text-white uppercase tracking-widest w-[40%]",
    className: "text-right px-10 py-6 w-[40%]",
    render: (item: any) => (
      <span className="font-black text-gray-800 text-sm tabular-nums">
        ${" "}
        {Number(item.costo).toLocaleString(undefined, {
          minimumFractionDigits: 2,
        })}
      </span>
    ),
  },
];

export default function GastosConstitucionPage() {
  const [isAdding, setIsAdding] = useState(false);
  const selectedPharmacy = usePharmacyStore((s) => s.selectedPharmacy);

  // 1. Generar periodo para la consulta (YYYY-MM)
  const date = new Date();
  const periodoActual = `${date.getFullYear()}_${String(date.getMonth() + 1).padStart(2, "0")}`;

  // Robustecimiento de ID para evitar prefijos si existen
  const cleanId = selectedPharmacy?.id?.split(":")[1] || selectedPharmacy?.id;
  const id_doc = cleanId ? `${cleanId}_${periodoActual}` : "";

  // 2. New Unified Hook
  const { useMovements } = useAccountant(id_doc);

  const { data: movements = [], isLoading } = useMovements(
    "Activo",
    "Gastos de Constitución",
  );

  // 3. Mapeo de datos
  const gastos_cons = useMemo(() => {
    return (movements || []).map((m) => ({
      ...m,
      id: m.id?.key?.String || m.fecha_registro,
      nombre: m.concepto,
      costo: m.monto,
    }));
  }, [movements]);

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

        <div className="bg-white rounded-[2.5rem] shadow-2xl shadow-blue-900/5 border border-gray-100 overflow-hidden relative">
          <DataTable
            data={gastos_cons}
            columns={COLUMNS}
            loading={isLoading}
            renderFooter={() => (
              <div className="bg-[#0061FF] text-white px-12 py-8 flex justify-between items-center">
                <span className="text-sm font-black uppercase tracking-widest">
                  Total Gastos Constitución
                </span>
                <span className="text-3xl font-black">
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

      <CrearGastoConstitucionModal
        isOpen={isAdding}
        onClose={() => setIsAdding(false)}
      />
    </DashboardLayout>
  );
}
