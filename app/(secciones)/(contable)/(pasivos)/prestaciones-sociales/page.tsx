"use client";

import { useState, useMemo } from "react";
import DashboardLayout from "@/components/ui/layout/layout";
import { DataTable } from "@/components/shared/dataTable/dataTable";
import { usePharmacyStore } from "@/store/usePharmaciesStore";
import { useApiQuery } from "@/hooks/useApi";
import RegistrarPrestacionModal from "@/features/contable/pasivos/components/prestaciones-sociales/components/RegistrarPrestacionSocialModal";

import { PageHeader } from "@/components/shared/layout/PageHeader";
import { RiAddLine } from "react-icons/ri";

export default function PrestacionesSocialesPage() {
  const [isAdding, setIsAdding] = useState(false);
  const selectedPharmacy = usePharmacyStore((s) => s.selectedPharmacy);

  // 1. Generar el ID del documento para el periodo actual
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

  // 2. Extraer prestaciones sociales del reporte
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
      align: "left" as const,
    },
    {
      header: "MONTO",
      key: "monto",
      align: "right" as const,
      render: (item: any) => (
        <div className="text-right font-bold text-gray-600">
          ${" "}
          {Number(item.monto).toLocaleString(undefined, {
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
        <span className="text-xs font-bold uppercase">
          Prestaciones Sociales
        </span>
      </div>
      <span className="text-2xl font-black">
        ${" "}
        {total.toLocaleString(undefined, {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        })}
      </span>
    </div>
  );

  return (
    <DashboardLayout>
      <div className="p-8 md:p-12 animate-in fade-in duration-500">
        <PageHeader
          title="Prestaciones Sociales"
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
            Agregar
          </button>
        </PageHeader>

        <div className="max-w-2xl bg-white rounded-3xl shadow-2xl shadow-blue-900/5 border border-gray-50 overflow-hidden relative">
          <DataTable
            data={prestacionesData}
            columns={columns}
            loading={isLoading}
            renderFooter={renderFooter}
            emptyTitle="Sin prestaciones"
            emptyDescription="No se encontraron registros de prestaciones sociales."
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
