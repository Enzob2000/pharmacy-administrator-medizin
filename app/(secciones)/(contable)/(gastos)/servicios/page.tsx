"use client";

import { useState, useMemo } from "react";
import DashboardLayout from "@/components/ui/layout/layout";
import { DataTable } from "@/components/shared/dataTable/dataTable";
import RegistrarSimpleGastoModal from "@/features/contable/gastos/components/generic/RegistrarSimpleGastoModal";
import { usePharmacyStore } from "@/store/usePharmaciesStore";
import { useApiQuery } from "@/hooks/useApi";
import {
  ReporteFinanciero,
  ItemFinanciero,
} from "@/features/contable/types/activos.constans";

export default function ServiciosPage() {
  const [isAdding, setIsAdding] = useState(false);
  const selectedPharmacy = usePharmacyStore((s) => s.selectedPharmacy);

  // 1. Configuración del periodo actual
  const date = new Date();
  const periodoActual = `${date.getFullYear()}_${String(date.getMonth() + 1).padStart(2, "0")}`;

  // 2. Consulta al reporte mensual real
  const { data, isLoading } = useApiQuery<ReporteFinanciero>(
    ["reporte-mensual", selectedPharmacy?.id, periodoActual],
    `/admin/reportes/${selectedPharmacy?.id}_${periodoActual}`,
    { enabled: !!selectedPharmacy?.id },
  );

  // 3. Extraer servicios (ajusta según la estructura de tu JSON de reporte)
  const serviciosData = data?.gastos?.servicio || [];

  const total = useMemo(
    () =>
      serviciosData.reduce(
        (sum: number, item: any) => sum + (item.monto || 0),
        0,
      ),
    [serviciosData],
  );

  const columns = [
    { header: "NOMBRE", key: "nombre" },
    {
      header: "MONTO",
      key: "monto",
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

  const renderFooter = () => (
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
      <div className="p-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h2 className="text-xl font-bold text-blue-600">Servicios</h2>
            <p className="text-xs text-gray-400">
              {selectedPharmacy?.name || "Seleccione farmacia"}
            </p>
          </div>
          <button
            onClick={() => setIsAdding(true)}
            disabled={!selectedPharmacy}
            className="bg-blue-600 text-white hover:bg-blue-700 rounded-full px-8 py-2.5 font-bold text-sm flex items-center gap-2 shadow-lg active:scale-95 transition-all disabled:opacity-50"
          >
            <span className="text-xl">+</span> Agregar
          </button>
        </div>

        <div className="max-w-xl">
          <DataTable
            data={serviciosData}
            columns={columns}
            renderFooter={renderFooter}
            loading={isLoading}
          />
        </div>
      </div>

      <RegistrarSimpleGastoModal
        isOpen={isAdding}
        onClose={() => setIsAdding(false)}
        title="Servicio"
        queryKey="servicios"
        // Este es el sufijo que se unirá a /admin/reportes/{id_doc}
        apiEndpoint="/gastos/servicio"
      />
    </DashboardLayout>
  );
}
