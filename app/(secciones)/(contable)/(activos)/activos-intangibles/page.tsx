"use client";

import { useState, useMemo } from "react";
import DashboardLayout from "@/components/ui/layout/layout";
import CrearActivoIntangibleModal from "@/features/contable/activos/components/activos-intangibles/CrearActivoIntangibleModal";
import { DataTable } from "@/components/shared/dataTable/dataTable";
import { usePharmacyStore } from "@/store/usePharmaciesStore";
import { useAccountant } from "@/features/contable/hooks/useAccountant";
import { ItemFinanciero } from "@/features/contable/types/activos.constans";
import { RiAddLine } from "react-icons/ri";
import { PageHeader } from "@/components/shared/layout/PageHeader";

export default function ActivosIntangiblesPage() {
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
    "Activos Fijos - Intangibles",
  );

  // Mapeo de datos
  const intangibles = useMemo(() => {
    return (movements || []).map((m) => ({
      ...m,
      id: m.id?.key?.String || m.fecha_registro, // Convert id object to string
      nombre: m.concepto,
      costo: m.monto,
    }));
  }, [movements]);

  const totalCosto = useMemo(() => {
    return intangibles.reduce(
      (sum, item) => sum + (Number(item.costo) || 0),
      0,
    );
  }, [intangibles]);

  // AJUSTE DE COLUMNAS: Alineación simétrica
  const columns = [
    {
      header: "NOMBRE DEL ACTIVO INTANGIBLE",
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
      header: "COSTO ADQUISICIÓN",
      key: "costo",
      align: "right" as const,
      headerClassName:
        "text-right px-10 text-[10px] font-black text-white uppercase tracking-widest w-[40%]",
      className: "text-right px-10 py-6 w-[40%]",
      render: (item: ItemFinanciero) => (
        <span className="font-black text-gray-800 text-sm tabular-nums">
          ${" "}
          {item.costo?.toLocaleString(undefined, { minimumFractionDigits: 2 })}
        </span>
      ),
    },
  ];

  return (
    <DashboardLayout>
      <div className="p-8 md:p-12 animate-in fade-in duration-700">
        <PageHeader
          title="Activos Intangibles"
          pharmacyName={selectedPharmacy?.name}
        >
          <button
            onClick={() => setIsModalOpen(true)}
            disabled={!selectedPharmacy}
            className="bg-[#0061FF] text-white rounded-2xl px-10 py-4 font-bold flex items-center gap-3 shadow-xl active:scale-95"
          >
            <RiAddLine
              className="group-hover:rotate-90 transition-transform duration-300"
              size={22}
            />
            Agregar Activo
          </button>
        </PageHeader>

        {/* Card Contenedora con bordes premium */}
        <div className="bg-white rounded-[2.5rem] shadow-2xl shadow-blue-900/5 border border-gray-100 overflow-hidden relative">
          <DataTable
            data={intangibles}
            columns={columns}
            loading={isLoading}
            emptyTitle="No hay activos intangibles"
            renderFooter={() => (
              <div className="bg-[#0061FF] text-white px-12 py-8 flex justify-between items-center">
                <span className="text-sm font-black uppercase tracking-widest">
                  Total Activos Intangibles
                </span>
                <span className="text-3xl font-black">
                  ${" "}
                  {totalCosto.toLocaleString(undefined, {
                    minimumFractionDigits: 2,
                  })}
                </span>
              </div>
            )}
          />
        </div>
      </div>

      <CrearActivoIntangibleModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </DashboardLayout>
  );
}
