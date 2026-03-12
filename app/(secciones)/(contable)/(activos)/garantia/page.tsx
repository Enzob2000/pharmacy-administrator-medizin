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
import { PageHeader } from "@/components/shared/layout/PageHeader";
import { RiAddLine } from "react-icons/ri";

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
        <PageHeader title="Garantias" pharmacyName={selectedPharmacy?.name}>
          <button
            onClick={() => setIsModalOpen(true)}
            disabled={!selectedPharmacy}
            className="bg-[#0061FF] text-white rounded-2xl px-10 py-4 font-bold flex items-center gap-3 shadow-xl active:scale-95"
          >
            <RiAddLine
              className="group-hover:rotate-90 transition-transform duration-300"
              size={22}
            />
            Agregar Garantia
          </button>
        </PageHeader>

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
