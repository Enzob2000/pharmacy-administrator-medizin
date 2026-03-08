"use client";

import { useState, useMemo } from "react";
import DashboardLayout from "@/components/ui/layout/layout";
import { DataTable } from "@/components/shared/dataTable/dataTable";
import RegistrarRetencionModal from "@/features/contable/pasivos/components/retenciones/CrearRetencionModal";
import { usePharmacyStore } from "@/store/usePharmaciesStore";
import { useApiQuery } from "@/hooks/useApi";
import { ReporteFinanciero } from "@/features/contable/types/activos.constans";
import { PageHeader } from "@/components/shared/layout/PageHeader";
import { RiAddLine } from "react-icons/ri";

export default function RetencionesPage() {
  const [isAdding, setIsAdding] = useState(false);
  const selectedPharmacy = usePharmacyStore((s) => s.selectedPharmacy);

  const date = new Date();
  const periodoActual = `${date.getFullYear()}_${String(date.getMonth() + 1).padStart(2, "0")}`;
  const id_doc = `${selectedPharmacy?.id}_${periodoActual}`;

  const { data, isLoading } = useApiQuery<ReporteFinanciero>(
    ["reporte-mensual", selectedPharmacy?.id, periodoActual],
    `/admin/reportes/${id_doc}`,
    { enabled: !!selectedPharmacy?.id },
  );

  const retencionesData = useMemo(
    () => data?.pasivos?.retenciones || [],
    [data],
  );

  const totalMonto = useMemo(
    () =>
      retencionesData.reduce(
        (sum: number, item: any) => sum + (Number(item.monto) || 0),
        0,
      ),
    [retencionesData],
  );

  const columns = [
    { header: "NOMBRE", key: "nombre", align: "left" as const },
    {
      header: "MONTO",
      key: "monto",
      align: "right" as const,
      render: (item: any) => (
        <div className="text-right font-bold text-gray-600">
          ${" "}
          {(Number(item.monto) || 0).toLocaleString(undefined, {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          })}{" "}
          USD
        </div>
      ),
    },
  ];

  const renderFooter = () => (
    <div className="flex justify-between items-center px-8 py-5 bg-[#0061FF] text-white">
      <div className="flex flex-col">
        <span className="text-[10px] font-black uppercase opacity-70 tracking-tighter">
          Total Acumulado
        </span>
        <span className="text-xs font-bold uppercase">Retenciones del mes</span>
      </div>
      <span className="text-2xl font-black">
        ${" "}
        {totalMonto.toLocaleString(undefined, {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        })}
      </span>
    </div>
  );

  return (
    <DashboardLayout>
      <div className="p-8 md:p-12 animate-in fade-in duration-500">
        <PageHeader title="Retenciones" pharmacyName={selectedPharmacy?.name}>
          <button
            onClick={() => setIsAdding(true)}
            disabled={!selectedPharmacy}
            className="group bg-[#0061FF] text-white hover:bg-blue-700 rounded-2xl px-10 py-4 font-bold text-sm flex items-center gap-3 shadow-lg hover:shadow-blue-200 transition-all active:scale-95 disabled:opacity-50"
          >
            <RiAddLine
              className="group-hover:rotate-90 transition-transform duration-300"
              size={20}
            />
            Nueva Retención
          </button>
        </PageHeader>

        <div className="max-w-2xl bg-white rounded-3xl shadow-2xl shadow-blue-900/5 border border-gray-50 overflow-hidden relative">
          <DataTable
            data={retencionesData}
            columns={columns}
            renderFooter={renderFooter}
            loading={isLoading}
            emptyTitle="Sin retenciones"
            emptyDescription="No se encontraron registros de retenciones para este periodo."
          />
        </div>
      </div>

      <RegistrarRetencionModal
        isOpen={isAdding}
        onClose={() => setIsAdding(false)}
      />
    </DashboardLayout>
  );
}
