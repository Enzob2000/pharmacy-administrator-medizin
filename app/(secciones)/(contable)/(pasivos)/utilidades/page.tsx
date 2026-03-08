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

export default function UtilidadesPage() {
  const queryClient = useQueryClient();
  const selectedPharmacy = usePharmacyStore((s) => s.selectedPharmacy);

  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const periodoActual = `${year}_${month}`;

  // Usamos el ID completo + Periodo para coincidir con el backend
  const id_doc = selectedPharmacy?.id
    ? `${selectedPharmacy.id}_${periodoActual}`
    : null;

  // 1. Query con Tipado Real a /utilidades
  const { data, isLoading } = useApiQuery<any>(
    ["reporte-utilidades", id_doc],
    `/admin/reportes/${id_doc}/utilidades`,
    { enabled: !!id_doc },
  );

  const { mutate, isPending: isUpdating } = useApiMutation("put", "" as any);

  const handleUpdate = () => {
    if (!id_doc) return;

    mutate(
      {
        url: `/admin/reportes/${id_doc}/utilidades`,
        body: {},
      },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({
            queryKey: ["reporte-utilidades", id_doc],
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

  // 2. Mapeo de Utilidad Bruta
  const utilidadesBruta = useMemo<MontoItem[]>(() => {
    const bruta = data?.bruta;
    if (!bruta) return [];
    return [
      { nombre: "INGRESOS", monto: bruta.ingresos },
      { nombre: "COSTOS", monto: bruta.costos },
    ];
  }, [data]);

  // 3. Mapeo de Utilidad Neta
  const utilidadesNeta = useMemo<MontoItem[]>(() => {
    const neta = data?.neta;
    if (!neta) return [];
    return [
      { nombre: "INGRESOS", monto: neta.ingresos },
      { nombre: "COSTOS", monto: neta.costos },
      { nombre: "GASTOS", monto: neta.gastos || 0 },
    ];
  }, [data]);

  const totalBruta = data?.bruta?.total || 0;
  const totalNeta = data?.neta?.total || 0;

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
      <div className="max-w-xl bg-white rounded-[32px] shadow-2xl shadow-blue-900/5 border border-gray-50 overflow-hidden">
        <DataTable
          data={items}
          columns={[
            {
              header: "CONCEPTO",
              key: "nombre",
            },
            {
              header: "MONTO",
              key: "monto",
              className: "text-right",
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
            <div className="bg-[#5D7CFF] text-white px-10 py-5 flex justify-between items-center font-black text-xs uppercase tracking-widest">
              <span>Resultado {title}</span>
              <span className="text-lg">
                ${" "}
                {Number(total).toLocaleString(undefined, {
                  minimumFractionDigits: 2,
                })}{" "}
                USD
              </span>
            </div>
          )}
        />
      </div>
    </div>
  );
}
