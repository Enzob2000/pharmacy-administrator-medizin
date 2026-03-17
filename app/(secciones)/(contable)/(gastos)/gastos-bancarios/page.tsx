"use client";

import { useState, useMemo } from "react";
import DashboardLayout from "@/components/ui/layout/layout";
import { DataTable } from "@/components/shared/dataTable/dataTable";
import RegistrarGastoBancarioModal from "@/features/contable/gastos/components/bancarios/RegistrarGastoBancarioModal";
import { usePharmacyStore } from "@/store/usePharmaciesStore";
import { useApiQuery } from "@/hooks/useApi";
import {
  ReporteFinanciero,
  ItemFinanciero,
} from "@/features/contable/types/activos.constans";
import { useAccountant } from "@/features/contable/hooks/useAccountant";
import { PageHeader } from "@/components/shared/layout/PageHeader";

export default function GastosBancariosPage() {
  const [isAdding, setIsAdding] = useState(false);
  const selectedPharmacy = usePharmacyStore((s) => s.selectedPharmacy);

  const date = new Date();
  const periodoActual = `${date.getFullYear()}_${String(date.getMonth() + 1).padStart(2, "0")}`;
  const cleanId = selectedPharmacy?.id?.split(":")[1] || selectedPharmacy?.id;
  const id_doc = cleanId ? `${cleanId}_${periodoActual}` : "";

  // 2. New Unified Hook
  const { useMovements } = useAccountant(id_doc);

  const { data: movements = [], isLoading } = useMovements("Gasto");

  const comisionesData = useMemo(
    () => movements.filter((m: any) => m.categoria === "Comisiones Bancarias"),
    [movements],
  );
  const interesesData = useMemo(
    () => movements.filter((m: any) => m.categoria === "Intereses Bancarios"),
    [movements],
  );

  const totalComisiones = useMemo(
    () =>
      comisionesData.reduce(
        (sum: number, item: any) => sum + (item.monto || 0),
        0,
      ),
    [comisionesData],
  );
  const totalIntereses = useMemo(
    () =>
      interesesData.reduce(
        (sum: number, item: any) => sum + (item.monto || 0),
        0,
      ),
    [interesesData],
  );

  const columns = [
    { header: "NOMBRE DEL BANCO", key: "concepto", align: "left" as const },
    {
      header: "MONTO",
      key: "monto",
      align: "right" as const,
      render: (item: any) => (
        <div className="text-right font-bold text-gray-600">
          {(item.monto || 0).toLocaleString(undefined, {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          })}{" "}
          USD
        </div>
      ),
    },
  ];

  const renderFooter = (total: number) => (
    <div className="flex justify-between items-center px-8 py-5 bg-[#0061FF] text-white">
      <div className="flex flex-col">
        <span className="text-[10px] font-black uppercase opacity-70 tracking-tighter">
          Total Acumulado
        </span>
        <span className="text-xs font-bold uppercase">Mes Actual</span>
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
          title="Gastos Bancarios"
          pharmacyName={selectedPharmacy?.name}
        >
          <button
            onClick={() => setIsAdding(true)}
            disabled={!selectedPharmacy}
            className="group bg-[#0061FF] text-white hover:bg-blue-700 rounded-2xl px-10 py-4 font-bold text-sm flex items-center gap-3 shadow-lg hover:shadow-blue-200 transition-all active:scale-95 disabled:opacity-50"
          >
            <span className="text-xl group-hover:rotate-90 transition-transform duration-300">
              +
            </span>{" "}
            Agregar Gasto
          </button>
        </PageHeader>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          <div className="flex flex-col">
            <h3 className="text-xs font-black text-blue-600 uppercase tracking-[0.2em] mb-4 ml-2">
              Comisiones Bancarias
            </h3>
            <div className="bg-white rounded-[2rem] shadow-2xl shadow-blue-900/5 border border-gray-50 overflow-hidden">
              <DataTable
                data={comisionesData}
                columns={columns}
                renderFooter={() => renderFooter(totalComisiones)}
                loading={isLoading}
                emptyTitle="Sin comisiones"
                emptyDescription="No hay comisiones registradas."
              />
            </div>
          </div>

          <div className="flex flex-col">
            <h3 className="text-xs font-black text-blue-600 uppercase tracking-[0.2em] mb-4 ml-2">
              Intereses Bancarios
            </h3>
            <div className="bg-white rounded-[2rem] shadow-2xl shadow-blue-900/5 border border-gray-50 overflow-hidden">
              <DataTable
                data={interesesData}
                columns={columns}
                renderFooter={() => renderFooter(totalIntereses)}
                loading={isLoading}
                emptyTitle="Sin intereses"
                emptyDescription="No hay intereses registrados."
              />
            </div>
          </div>
        </div>
      </div>

      <RegistrarGastoBancarioModal
        isOpen={isAdding}
        onClose={() => setIsAdding(false)}
      />
    </DashboardLayout>
  );
}
