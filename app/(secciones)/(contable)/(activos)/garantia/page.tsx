"use client";

import { useState, useMemo } from "react";
import DashboardLayout from "@/components/ui/layout/layout";
import RegistrarGarantiaModal from "@/features/contable/activos/components/garantia/CrearGarantiaModal";
import { DataTable } from "@/components/shared/dataTable/dataTable";
import { usePharmacyStore } from "@/store/usePharmaciesStore";
import { useApiQuery } from "@/hooks/useApi";
import {
  ReporteFinanciero,
  ItemFinanciero,
} from "@/features/contable/types/activos.constans";

export default function GarantiaPage() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const selectedPharmacy = usePharmacyStore((s) => s.selectedPharmacy);

  const date = new Date();
  const periodoActual = `${date.getFullYear()}_${String(date.getMonth() + 1).padStart(2, "0")}`;
  const id_doc = selectedPharmacy?.id;

  const { data, isLoading } = useApiQuery<ReporteFinanciero>(
    ["reporte-mensual", id_doc, periodoActual],
    `/admin/reportes/${id_doc}_${periodoActual}`,
    { enabled: !!id_doc }, // Seguridad para evitar llamadas sin ID
  );

  const garantias = useMemo(() => {
    return data?.activos?.garantias || [];
  }, [data]);

  // 4. Calcular total dinámico (SOLUCIÓN AL TYPE ERROR)
  const totalCosto = useMemo(() => {
    return garantias.reduce((sum, item) => {
      // Usamos monto o costo con un fallback a 0 para TypeScript
      const valor = item.monto || item.costo || 0;
      return sum + Number(valor);
    }, 0);
  }, [garantias]);

  const columns = [
    {
      header: "Nombre",
      key: "nombre",
      className: "py-5 px-8 font-bold text-gray-700 uppercase",
    },
    {
      header: "Costo / Monto",
      key: "monto",
      headerClassName: "text-right px-8",
      render: (item: ItemFinanciero) => (
        <div className="text-right font-black text-gray-600 px-8">
          ${" "}
          {(item.monto || item.costo || 0).toLocaleString(undefined, {
            minimumFractionDigits: 2,
          })}
        </div>
      ),
    },
  ];

  const renderFooter = () => (
    <div className="flex justify-between items-center px-10 py-5 bg-[#0061FF] text-white rounded-b-2xl shadow-inner font-black text-xs uppercase tracking-widest">
      <span>Total Garantías</span>
      <span className="text-lg">
        $ {totalCosto.toLocaleString(undefined, { minimumFractionDigits: 2 })}{" "}
        USD
      </span>
    </div>
  );

  return (
    <DashboardLayout>
      <div className="flex flex-col h-full p-8 animate-in fade-in duration-500">
        <div className="flex justify-between items-end mb-8">
          <div className="animate-in slide-in-from-left duration-500">
            <h2 className="text-3xl font-black text-gray-800 tracking-tight">
              Garantías
            </h2>
            <p className="text-sm font-medium text-blue-500 uppercase tracking-widest flex items-center gap-2">
              <span className="opacity-70">Farmacia:</span>{" "}
              {selectedPharmacy?.name || "Sin farmacia seleccionada"}
            </p>
          </div>
          <button
            onClick={() => setIsModalOpen(true)}
            disabled={!selectedPharmacy}
            className="bg-[#0061FF] text-white hover:bg-blue-700 rounded-2xl px-8 py-3.5 font-bold text-sm flex items-center gap-2 shadow-xl shadow-blue-500/20 active:scale-95 transition-all disabled:opacity-50"
          >
            + Agregar Garantía
          </button>
        </div>

        {/* Contenedor Premium estilo Medicina */}
        <div className="max-w-4xl bg-white rounded-[2rem] shadow-2xl shadow-blue-900/5 border border-gray-100 overflow-hidden">
          <DataTable
            data={garantias}
            columns={columns}
            renderFooter={renderFooter}
            loading={isLoading}
            emptyTitle="No hay garantías"
            emptyDescription="Comience agregando su primera garantía para este periodo fiscal."
          />
        </div>
      </div>

      <RegistrarGarantiaModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </DashboardLayout>
  );
}
