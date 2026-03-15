"use client";

import { useState, useMemo, useEffect } from "react";
import DashboardLayout from "@/components/ui/layout/layout";
import { DataTable } from "@/components/shared/dataTable/dataTable";
import RegistrarImpuestoModal from "@/features/contable/pasivos/components/impuestos/CrearImpuestoModal";
import { usePharmacyStore } from "@/store/usePharmaciesStore";
import { useApiQuery } from "@/hooks/useApi";
import { HiOutlineDocumentText } from "react-icons/hi";
import { CgSpinnerTwo } from "react-icons/cg";
import { ReporteFinanciero } from "@/features/contable/types/activos.constans";

import { PageHeader } from "@/components/shared/layout/PageHeader";
import { RiAddLine } from "react-icons/ri";

export default function ImpuestosPage() {
  const [isAdding, setIsAdding] = useState(false);
  const [isSwitching, setIsSwitching] = useState(false);

  const selectedPharmacy = usePharmacyStore((s) => s.selectedPharmacy);

  const date = new Date();
  const periodoActual = `${date.getFullYear()}_${String(date.getMonth() + 1).padStart(2, "0")}`;

  const { data, isLoading } = useApiQuery<ReporteFinanciero>(
    ["reporte-mensual", selectedPharmacy?.id, periodoActual],
    `/admin/reportes/${selectedPharmacy?.id}_${periodoActual}`,
    { enabled: !!selectedPharmacy?.id },
  );

  console.log(JSON.stringify(data, null, 2));

  const impuestosData = useMemo(() => {
    const montoImpuesto = data?.pasivos?.impuestos_por_pagar;

    if (typeof montoImpuesto === "number") {
      return [
        {
          nombre: "Impuestos del Periodo",
          monto: montoImpuesto,
        },
      ];
    }

    return [];
  }, [data]);

  const total = useMemo(() => {
    if (!Array.isArray(impuestosData)) return 0;

    return impuestosData.reduce((sum: number, item: any) => {
      const monto = Number(item?.monto);
      return sum + (isNaN(monto) ? 0 : monto);
    }, 0);
  }, [impuestosData]);

  const columns = [
    { header: "DESCRIPCIÓN", key: "nombre", align: "left" as const },
    {
      header: "MONTO A PAGAR",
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
        <span className="text-xs font-bold uppercase">Impuestos por pagar</span>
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
          title="Impuestos por Pagar"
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
            Nuevo Impuesto
          </button>
        </PageHeader>

        <div className="max-w-2xl bg-white rounded-3xl shadow-2xl shadow-blue-900/5 border border-gray-50 overflow-hidden relative">
          <DataTable
            data={impuestosData as any}
            columns={columns}
            loading={isLoading}
            renderFooter={renderFooter}
            emptyTitle="Sin impuestos"
            emptyDescription="No se encontraron registros de impuestos por pagar."
          />
        </div>
      </div>

      <RegistrarImpuestoModal
        isOpen={isAdding}
        onClose={() => setIsAdding(false)}
      />
    </DashboardLayout>
  );
}
