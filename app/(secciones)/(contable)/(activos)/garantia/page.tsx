"use client";

import { useState, useMemo } from "react";
import DashboardLayout from "@/components/ui/layout/layout";
import RegistrarGarantiaModal from "@/features/contable/activos/components/garantia/CrearGarantiaModal";
import { DataTable } from "@/components/shared/dataTable/dataTable";
import { usePharmacyStore } from "@/store/usePharmaciesStore";
import { useAccountant } from "@/features/contable/hooks/useAccountant";
import { ItemFinanciero } from "@/features/contable/types/activos.constans";
import { RiAddLine } from "react-icons/ri";
import { PageHeader } from "@/components/shared/layout/PageHeader";

export default function GarantiaPage() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const selectedPharmacy = usePharmacyStore((s) => s.selectedPharmacy);

  const date = new Date();
  const periodoActual = `${date.getFullYear()}_${String(date.getMonth() + 1).padStart(2, "0")}`;

  const cleanId = selectedPharmacy?.id?.split(":")[1] || selectedPharmacy?.id;
  const id_doc = cleanId ? `${cleanId}_${periodoActual}` : "";

  // 2. New Unified Hook
  const { useMovements } = useAccountant(id_doc);

  const { data: movements = [], isLoading } = useMovements(
    "Activo",
    "Garantías",
  );

  // Mapeo de datos
  const garantias = useMemo(() => {
    return (movements || []).map((m) => ({
      ...m,
      id: m.id?.key?.String || m.fecha_registro,
      nombre: m.concepto,
      // monto ya viene en m.monto
    }));
  }, [movements]);

  // 4. Calcular total dinámico
  const totalCosto = useMemo(() => {
    return garantias.reduce((sum, item) => {
      return sum + (Number(item.monto) || 0);
    }, 0);
  }, [garantias]);

  const columns = [
    {
      header: "NOMBRE DE LA GARANTÍA",
      key: "nombre",
      align: "left" as const,
      headerClassName:
        "text-left px-10 text-[10px] font-black text-white uppercase tracking-widest w-[60%]",
      className: "text-left px-10 py-6 w-[60%]",
      render: (item: any) => (
        <span className="font-bold text-gray-800 text-xs uppercase">
          {item.nombre}
        </span>
      ),
    },
    {
      header: "MONTO EN DEPÓSITO",
      key: "monto",
      align: "right" as const,
      headerClassName:
        "text-right px-10 text-[10px] font-black text-white uppercase tracking-widest w-[40%]",
      className: "text-right px-10 py-6 w-[40%]",
      render: (item: ItemFinanciero) => (
        <span className="font-black text-gray-800 text-sm tabular-nums">
          ${" "}
          {(item.monto || item.costo || 0).toLocaleString(undefined, {
            minimumFractionDigits: 2,
          })}
        </span>
      ),
    },
  ];

  const renderFooter = () => (
    <div className="bg-[#0061FF] text-white px-12 py-8 flex justify-between items-center">
      <span className="text-sm font-black uppercase tracking-widest">
        Total Garantías
      </span>
      <span className="text-3xl font-black">
        $ {totalCosto.toLocaleString(undefined, { minimumFractionDigits: 2 })}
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
        <div className="bg-white rounded-[2.5rem] shadow-2xl shadow-blue-900/5 border border-gray-100 overflow-hidden relative">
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
