"use client";

import { useState, useMemo } from "react";
import DashboardLayout from "@/components/ui/layout/layout";
import { DataTable } from "@/components/shared/dataTable/dataTable";
import RegistrarActivoCorrienteModal from "@/features/contable/activos/components/activos-corrientes/CrearActivoCorrienteModal";
import { PageHeader } from "@/components/shared/layout/PageHeader";
import { RiAddLine } from "react-icons/ri";
import { usePharmacyStore } from "@/store/usePharmaciesStore";
import { useApiQuery } from "@/hooks/useApi";
import { ReporteFinanciero } from "@/features/contable/types/activos.constans";

export default function ActivosCorrientesPage() {
  const [isAdding, setIsAdding] = useState(false);
  const selectedPharmacy = usePharmacyStore((s) => s.selectedPharmacy);

  // Periodo actual (YYYY_MM) e ID directo
  const date = new Date();
  const periodoActual = `${date.getFullYear()}_${String(date.getMonth() + 1).padStart(2, "0")}`;
  const id_doc = selectedPharmacy?.id;

  const { data, isLoading } = useApiQuery<ReporteFinanciero>(
    ["reporte-mensual", id_doc, periodoActual],
    `/admin/reportes/${id_doc}_${periodoActual}`,
    { enabled: !!id_doc },
  );

  // Extraemos las 3 secciones de activos corrientes
  const corrientes = useMemo(() => {
    return (
      data?.activos?.activos_corrientes || {
        isrl: [],
        iva_debito: [],
        iva_credito: [],
      }
    );
  }, [data]);

  const isrlColumns = [
    { header: "NOMBRE", key: "nombre", align: "left" as const },
    {
      header: "MONTO ($)",
      key: "monto",
      align: "right" as const,
      render: (item: any) => (
        <div className="font-bold text-gray-600">
          ${" "}
          {Number(item.monto).toLocaleString(undefined, {
            minimumFractionDigits: 2,
          })}
        </div>
      ),
    },
  ];

  const ivaColumns = [
    { header: "BASE IMPONIBLE", key: "base_imponible", align: "left" as const },
    {
      header: "IVA A DECLARAR",
      key: "iva_a_declarar",
      align: "right" as const,
      render: (item: any) => (
        <div className="font-bold text-gray-600">
          ${" "}
          {Number(item.iva_a_declarar).toLocaleString(undefined, {
            minimumFractionDigits: 2,
          })}
        </div>
      ),
    },
  ];

  return (
    <DashboardLayout>
      <div className="flex-1 p-8 md:p-12 overflow-y-auto animate-in fade-in duration-500">
        <PageHeader
          title="Activos Corrientes"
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
            Agregar Impuesto
          </button>
        </PageHeader>

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
          {isLoading ? (
            <div className="col-span-full flex justify-center p-20 text-blue-400 animate-pulse font-bold">
              Cargando reportes...
            </div>
          ) : (
            <>
              <div className="space-y-4">
                <h3 className="text-blue-600 font-bold text-sm uppercase tracking-widest px-2">
                  Reporte
                </h3>
                <DataTable
                  data={corrientes.isrl}
                  columns={isrlColumns}
                  loading={false}
                  emptyTitle="No hay registros de ISRL"
                />
              </div>

              <div className="space-y-4">
                <h3 className="text-blue-600 font-bold text-sm uppercase tracking-widest px-2">
                  IVA Débito
                </h3>
                <DataTable
                  data={corrientes.iva_debito}
                  columns={ivaColumns}
                  loading={false}
                  emptyTitle="No hay registros de IVA Débito"
                />
              </div>

              <div className="space-y-4">
                <h3 className="text-blue-600 font-bold text-sm uppercase tracking-widest px-2">
                  IVA Crédito
                </h3>
                <DataTable
                  data={corrientes.iva_credito}
                  columns={ivaColumns}
                  loading={false}
                  emptyTitle="No hay registros de IVA Crédito"
                />
              </div>
            </>
          )}
        </div>
      </div>

      <RegistrarActivoCorrienteModal
        isOpen={isAdding}
        onClose={() => setIsAdding(false)}
      />
    </DashboardLayout>
  );
}
