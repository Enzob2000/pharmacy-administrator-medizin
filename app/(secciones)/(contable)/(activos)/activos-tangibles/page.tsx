"use client";

import { useState, useMemo } from "react";
import DashboardLayout from "@/components/ui/layout/layout";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { DataTable } from "@/components/shared/dataTable/dataTable";
import CrearActivoTangibleModal from "@/features/contable/activos/components/activos-tangibles/CrearActivoTangibleModal";
import { usePharmacyStore } from "@/store/usePharmaciesStore";
import { useApiQuery } from "@/hooks/useApi";
import {
  ReporteFinanciero,
  ItemFinanciero,
} from "@/features/contable/types/activos.constans";
import { RiAddLine } from "react-icons/ri";
import { PageHeader } from "@/components/shared/layout/PageHeader";

export default function ActivosTangiblesPage() {
  const [isAdding, setIsAdding] = useState(false);
  const pathname = usePathname();
  const selectedPharmacy = usePharmacyStore((s) => s.selectedPharmacy);

  // Periodo actual con guion bajo
  const date = new Date();
  const periodoActual = `${date.getFullYear()}_${String(date.getMonth() + 1).padStart(2, "0")}`;
  const id_doc = selectedPharmacy?.id;

  // Llamada real al reporte
  const { data, isLoading } = useApiQuery<ReporteFinanciero>(
    ["reporte-mensual", id_doc, periodoActual],
    `/admin/reportes/${id_doc}_${periodoActual}`,
    { enabled: !!id_doc },
  );

  // Data real de activos tangibles
  const tangibles = useMemo(() => {
    return data?.activos?.activos_tangibles || [];
  }, [data]);

  const totalCosto = useMemo(() => {
    return tangibles.reduce((sum, item) => sum + (item.costo || 0), 0);
  }, [tangibles]);

  const columns = [
    {
      header: "NOMBRE DEL ACTIVO",
      key: "nombre",
      className:
        "py-6 px-10 text-[10px] font-black text-[#0061FF] uppercase tracking-tighter",
      headerClassName: "text-left px-10",
    },
    {
      header: "COSTO ADQUISICIÓN",
      key: "costo",
      headerClassName:
        "text-right px-10 text-[10px] font-black text-[#0061FF] uppercase tracking-tighter",
      className: "text-right px-10 py-6 font-bold text-gray-700",
      render: (item: ItemFinanciero) => (
        <span className="tabular-nums">
          ${" "}
          {(item.costo ?? 0).toLocaleString(undefined, {
            minimumFractionDigits: 2,
          })}
        </span>
      ),
    },
  ];

  const renderFooter = () => (
    <div className="bg-[#5D7CFF] text-white px-12 py-5 flex justify-between items-center relative overflow-hidden">
      <div className="relative z-10">
        <span className="text-[11px] font-black uppercase tracking-[0.2em]">
          TOTALES ACTIVO TANGIBLE
        </span>
      </div>
      <div className="text-right relative z-10">
        <span className="text-lg font-black tracking-tight">
          $ {totalCosto.toLocaleString(undefined, { minimumFractionDigits: 2 })}{" "}
          USD
        </span>
      </div>
    </div>
  );

  return (
    <DashboardLayout>
      {/* Content */}
      <div className="p-8 md:p-12 animate-in fade-in duration-500">
        <PageHeader
          title="Activos Tangibles"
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
            Agregar Activo
          </button>
        </PageHeader>

        <div className="max-w-4xl bg-white rounded-[3rem] shadow-[0_40px_100px_rgba(0,0,0,0.04)] border border-gray-100/50 overflow-hidden backdrop-blur-sm">
          <DataTable
            data={tangibles}
            columns={columns}
            renderFooter={renderFooter}
            loading={isLoading}
            emptyTitle="No hay activos tangibles"
            emptyDescription="Comience agregando su primer activo físico."
          />
        </div>
      </div>

      <CrearActivoTangibleModal
        isOpen={isAdding}
        onClose={() => setIsAdding(false)}
      />
    </DashboardLayout>
  );
}
