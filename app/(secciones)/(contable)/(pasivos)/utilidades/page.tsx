"use client";

import { useMemo } from "react";
import DashboardLayout from "@/components/ui/layout/layout";
import { DataTable } from "@/components/shared/dataTable/dataTable";
import { usePharmacyStore } from "@/store/usePharmaciesStore";
import { useApiQuery, useApiMutation } from "@/hooks/useApi";
import { RiRefreshLine } from "react-icons/ri";
import { useQueryClient } from "@tanstack/react-query";
import {
  ReporteFinanciero,
  ItemFinanciero,
} from "@/features/contable/types/activos.constans";

interface MontoItem {
  nombre: string;
  monto: number;
}

import { PageHeader } from "@/components/shared/layout/PageHeader";

import { useAccountant } from "@/features/contable/hooks/useAccountant";

export default function UtilidadesPage() {
  const queryClient = useQueryClient();
  const selectedPharmacy = usePharmacyStore((s) => s.selectedPharmacy);

  const date = new Date();
  const periodoActual = `${date.getFullYear()}_${String(date.getMonth() + 1).padStart(2, "0")}`;

  const cleanId = selectedPharmacy?.id?.split(":")[1] || selectedPharmacy?.id;
  const id_doc = cleanId ? `${cleanId}_${periodoActual}` : "";

  // 2. New Unified Hook
  const { useReporte, useConsolidar } = useAccountant(id_doc);

  const { data, isLoading } = useReporte();
  const { mutate, isPending: isUpdating } = useConsolidar();

  const handleUpdate = () => {
    if (!id_doc || !selectedPharmacy?.id) return;

    mutate(
      {
        url: `/admin/reportes/${id_doc}/consolidar/${cleanId}`,
        body: {},
      },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({
            queryKey: ["accountant", "reporte", id_doc],
          });
        },
        onError: (err: any) => {
          console.error(
            "Error al recalcular:",
            err.response?.data || err.message,
          );
          alert(
            "Error al recalcular. Asegúrese de que el reporte exista para este periodo.",
          );
        },
      },
    );
  };

  // 3. Mapeo de Utilidad Bruta (Ingresos - Costos)
  const utilidadesBruta = useMemo<MontoItem[]>(() => {
    if (!data) return [];
    return [
      { nombre: "INGRESOS TOTALES", monto: data.total_ingresos || 0 },
      { nombre: "COSTOS TOTALES", monto: (data as any).total_costos || 0 }, // Usamos any para total_costos por ahora
    ];
  }, [data]);

  // 4. Mapeo de Utilidad Neta (Utilidad Bruta - Gastos)
  const utilidadesNeta = useMemo<MontoItem[]>(() => {
    if (!data) return [];
    return [
      { nombre: "UTILIDAD BRUTA", monto: (data as any).utilidad_bruta || 0 },
      { nombre: "GASTOS TOTALES", monto: data.total_gastos || 0 },
    ];
  }, [data]);

  const totalBruta = (data as any)?.utilidad_bruta || 0;
  const totalNeta = data?.utilidad_neta || 0;

  return (
    <DashboardLayout>
      <div className="p-8 md:p-12 animate-in fade-in duration-500">
        <PageHeader title="Utilidades" pharmacyName={selectedPharmacy?.name}>
          <button
            onClick={handleUpdate}
            disabled={!id_doc || isUpdating}
            className="bg-white text-[#0061FF] border-2 border-[#0061FF] hover:bg-blue-50 rounded-2xl px-10 py-3.5 font-bold text-sm flex items-center gap-3 shadow-sm transition-all active:scale-95 disabled:opacity-50"
          >
            <RiRefreshLine
              className={isUpdating ? "animate-spin" : ""}
              size={22}
            />
            {isUpdating ? "Recalculando..." : "Recalcular Utilidades"}
          </button>
        </PageHeader>

        <div className="flex flex-col gap-10">
          <UtilidadSection
            title="Utilidad Bruta"
            items={utilidadesBruta}
            total={totalBruta}
            loading={isLoading}
          />
          <UtilidadSection
            title="Utilidad Neta"
            items={utilidadesNeta}
            total={totalNeta}
            loading={isLoading}
          />
        </div>
      </div>
    </DashboardLayout>
  );
}

// Componente Interno con Tipado
function UtilidadSection({
  title,
  items,
  total,
  loading,
}: {
  title: string;
  items: MontoItem[];
  total: number;
  loading: boolean;
}) {
  return (
    <div className="flex flex-col gap-4 animate-in slide-in-from-bottom-4 duration-700">
      <h3 className="text-sm font-black text-gray-400 uppercase tracking-[0.2em] ml-4">
        {title}
      </h3>
      <div className="bg-white rounded-[2.5rem] shadow-2xl shadow-blue-900/5 border border-gray-100 overflow-hidden">
        <DataTable
          data={items}
          columns={[
            {
              header: "CONCEPTO",
              key: "nombre",
              align: "left" as const,
              headerClassName:
                "text-left px-10 text-[10px] font-black text-white uppercase tracking-widest w-[60%]",
              className: "text-left px-10 py-6 w-[60%]",
            },
            {
              header: "MONTO",
              key: "monto",
              align: "right" as const,
              headerClassName:
                "text-right px-10 text-[10px] font-black text-white uppercase tracking-widest w-[40%]",
              className: "text-right px-10 py-6 w-[40%]",
              render: (i: MontoItem) => (
                <span className="font-bold text-gray-600">
                  ${" "}
                  {Number(i.monto).toLocaleString(undefined, {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </span>
              ),
            },
          ]}
          loading={loading}
          renderFooter={() => (
            <div className="bg-[#0061FF] text-white px-12 py-8 flex justify-between items-center font-black text-xs uppercase tracking-widest">
              <span className="text-sm font-black uppercase tracking-widest">
                Resultado {title}
              </span>
              <span className="text-3xl">
                ${" "}
                {Number(total).toLocaleString(undefined, {
                  minimumFractionDigits: 2,
                })}
              </span>
            </div>
          )}
        />
      </div>
    </div>
  );
}
