"use client";

import { useState, useMemo } from "react";
import DashboardLayout from "@/components/ui/layout/layout";
import CrearActivoIntangibleModal from "@/features/contable/activos/components/activos-intangibles/CrearActivoIntangibleModal";
import { DataTable } from "@/components/shared/dataTable/dataTable";
import { usePharmacyStore } from "@/store/usePharmaciesStore";
import { useApiQuery } from "@/hooks/useApi";
import {
  ReporteFinanciero,
  ItemFinanciero,
} from "@/features/contable/types/activos.constans";
import { PageHeader } from "@/components/shared/layout/PageHeader";
import { RiAddLine } from "react-icons/ri";

export default function ActivosIntangiblesPage() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const selectedPharmacy = usePharmacyStore((s) => s.selectedPharmacy);

  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const periodoActual = `${year}_${month}`;

  const cleanId = selectedPharmacy?.id?.split(":")[1] || selectedPharmacy?.id;
  const id_doc = cleanId ? `${cleanId}_${periodoActual}` : null;

  const { data, isLoading } = useApiQuery<ReporteFinanciero>(
    ["reporte-mensual", id_doc],
    `/admin/reportes/${id_doc}`,
    { enabled: !!id_doc },
  );

  const intangibles = useMemo(
    () => data?.activos?.activos_intangibles || [],
    [data],
  );

  const totalCosto = useMemo(() => {
    return intangibles.reduce(
      (sum, item) => sum + (Number(item.costo) || 0),
      0,
    );
  }, [intangibles]);

  // AJUSTE DE COLUMNAS: Alineación simétrica
  const columns = [
    {
      header: "NOMBRE DEL ACTIVO",
      key: "nombre",
      // Añadimos padding extra para que respire
      className:
        "py-5 px-10 text-[10px] font-black text-[#0061FF] uppercase tracking-tighter",
    },
    {
      header: "COSTO ADQUISICIÓN",
      key: "costo",
      // Forzamos que el encabezado también sea text-right para que cuadre con el monto
      headerClassName: "text-right px-10",
      className: "text-right px-10 py-5 font-bold text-gray-700",
      render: (item: ItemFinanciero) => (
        <span>
          ${" "}
          {(item.costo ?? 0).toLocaleString(undefined, {
            minimumFractionDigits: 2,
          })}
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
            className="group bg-[#0061FF] text-white hover:bg-blue-700 rounded-2xl px-10 py-4 font-bold text-sm flex items-center gap-3 shadow-lg hover:shadow-blue-200 transition-all active:scale-95 disabled:opacity-50"
          >
            <RiAddLine
              className="group-hover:rotate-90 transition-transform duration-300"
              size={20}
            />
            Agregar Activo
          </button>
        </PageHeader>

        {/* Card Contenedora con bordes premium */}
        <div className="max-w-3xl bg-white rounded-[3rem] shadow-[0_40px_100px_rgba(0,0,0,0.04)] border border-gray-100/50 overflow-hidden backdrop-blur-sm">
          <DataTable
            data={intangibles}
            columns={columns}
            loading={isLoading}
            emptyTitle="No hay activos intangibles"
            renderFooter={() => (
              <div className="bg-[#5D7CFF] text-white px-12 py-5 flex justify-between items-center relative overflow-hidden">
                <div className="relative z-10">
                  <span className="text-[11px] font-black uppercase tracking-[0.2em]">
                    TOTALES ACTIVO INTANGIBLE
                  </span>
                </div>
                <div className="text-right relative z-10">
                  <span className="text-lg font-black tracking-tight">
                    ${" "}
                    {totalCosto.toLocaleString(undefined, {
                      minimumFractionDigits: 2,
                    })}{" "}
                    USD
                  </span>
                </div>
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
