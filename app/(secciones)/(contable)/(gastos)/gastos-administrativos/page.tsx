"use client";

import { useState, useMemo } from "react";
import DashboardLayout from "@/components/ui/layout/layout";
import { DataTable } from "@/components/shared/dataTable/dataTable";
import RegistrarGastoAdministrativoModal from "@/features/contable/gastos/components/administrativos/RegistrarGastoModal";
import { usePharmacyStore } from "@/store/usePharmaciesStore";
import { useApiQuery } from "@/hooks/useApi";
import {
  ReporteFinanciero,
  ItemFinanciero,
} from "@/features/contable/types/activos.constans";
import { PageHeader } from "@/components/shared/layout/PageHeader";
import { RiAddLine } from "react-icons/ri";

export default function GastosAdministrativosPage() {
  const [isAdding, setIsAdding] = useState(false);
  const selectedPharmacy = usePharmacyStore((s) => s.selectedPharmacy);

  // 1. Obtener Periodo Actual
  const date = new Date();
  const periodoActual = `${date.getFullYear()}_${String(date.getMonth() + 1).padStart(2, "0")}`;

  // 2. Query para obtener los datos reales
  const { data, isLoading } = useApiQuery<ReporteFinanciero>(
    ["reporte-mensual", selectedPharmacy?.id, periodoActual],
    `/admin/reportes/${selectedPharmacy?.id}_${periodoActual}`,
    { enabled: !!selectedPharmacy?.id },
  );

  // 3. Extraer listas del reporte (ajusta según la estructura real de tu JSON)
  const sueldosData = data?.gastos?.administrativos?.sueldos || [];
  const vacacionesData = data?.gastos?.administrativos?.vacaciones || [];

  const totalSueldos = useMemo(
    () =>
      sueldosData.reduce(
        (sum: number, item: any) => sum + (item.monto || 0),
        0,
      ),
    [sueldosData],
  );
  const totalVacaciones = useMemo(
    () =>
      vacacionesData.reduce(
        (sum: number, item: any) => sum + (item.monto || 0),
        0,
      ),
    [vacacionesData],
  );

  const columns = [
    { header: "NOMBRE", key: "nombre", align: "left" as const },
    {
      header: "MONTO",
      key: "monto",
      align: "right" as const,
      render: (item: any) => (
        <div className="text-right font-bold text-gray-600">
          {(item.monto || 0).toLocaleString(undefined, {
            minimumFractionDigits: 2,
          })}{" "}
          USD
        </div>
      ),
    },
  ];

  const renderFooter = (total: number) => (
    <div className="flex justify-between items-center px-6 py-2 bg-[#0061FF] text-white rounded-b-xl">
      <span className="text-[11px] font-black uppercase tracking-widest">
        Total
      </span>
      <span className="text-[14px] font-bold">
        {total.toLocaleString(undefined, { minimumFractionDigits: 2 })} USD
      </span>
    </div>
  );

  return (
    <DashboardLayout>
      <div className="p-8 md:p-12 animate-in fade-in duration-500">
        <PageHeader
          title="Gastos Administrativos"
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
            Registrar Gasto
          </button>
        </PageHeader>

        <div className="space-y-12">
          <div className="max-w-xl">
            <h3 className="text-sm font-bold text-gray-700 mb-4 uppercase tracking-tighter">
              Sueldos
            </h3>
            <DataTable
              data={sueldosData}
              columns={columns}
              renderFooter={() => renderFooter(totalSueldos)}
              loading={isLoading}
            />
          </div>

          <div className="max-w-xl">
            <h3 className="text-sm font-bold text-gray-700 mb-4 uppercase tracking-tighter">
              Vacaciones
            </h3>
            <DataTable
              data={vacacionesData}
              columns={columns}
              renderFooter={() => renderFooter(totalVacaciones)}
              loading={isLoading}
            />
          </div>
        </div>
      </div>

      <RegistrarGastoAdministrativoModal
        isOpen={isAdding}
        onClose={() => setIsAdding(false)}
      />
    </DashboardLayout>
  );
}
