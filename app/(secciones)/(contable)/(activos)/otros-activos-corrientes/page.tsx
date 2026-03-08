"use client";

import { useState, useMemo } from "react";
import DashboardLayout from "@/components/ui/layout/layout";
import { DataTable } from "@/components/shared/dataTable/dataTable";
import RegistrarActivoCorrienteModal from "@/features/contable/activos/components/activos-corrientes/CrearActivoCorrienteModal";
import { usePharmacyStore } from "@/store/usePharmaciesStore";
import { useApiQuery } from "@/hooks/useApi";
import { ReporteFinanciero } from "@/features/contable/types/activos.constans";
import { PageHeader } from "@/components/shared/layout/PageHeader";
import { RiAddLine } from "react-icons/ri";

const SUB_MENU_ITEMS = [
  { name: "Activos intangibles", href: "/activosIntangibles" },
  { name: "Gastos Constitución", href: "/gastosConstitucion" },
  { name: "Garantía", href: "/garantia" },
  { name: "Inventario", href: "/inventario" },
  { name: "Activos corrientes", href: "/activosCorrientes" },
  { name: "Otros activos corrientes", href: "/otrosActivosCorrientes" },
  { name: "Activos tangibles", href: "/activosTangibles" },
  { name: "Activos depreciable", href: "/activosDepreciable" },
];

const MOCK_DATA = [{ id: "1", nombre: "OTROS", monto: 500 }];

export default function OtrosActivosCorrientesPage() {
  const [isAdding, setIsAdding] = useState(false);
  const selectedPharmacy = usePharmacyStore((s) => s.selectedPharmacy);

  // Periodo actual (YYYY_MM)
  const date = new Date();
  const periodoActual = `${date.getFullYear()}_${String(date.getMonth() + 1).padStart(2, "0")}`;
  const id_doc = selectedPharmacy?.id;

  const { data, isLoading } = useApiQuery<ReporteFinanciero>(
    ["reporte-mensual", id_doc, periodoActual],
    `/admin/reportes/${id_doc}_${periodoActual}`,
    { enabled: !!id_doc },
  );

  const otros = useMemo(() => {
    return data?.activos?.cuentas_por_cobrar?.otros || [];
  }, [data]);

  const columns = [
    { header: "NOMBRE", key: "nombre", align: "left" as const },
    {
      header: "MONTO ADEUDADO",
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

  return (
    <DashboardLayout>
      <div className="flex-1 p-8 md:p-12 overflow-y-auto animate-in fade-in duration-500">
        <PageHeader
          title="Otros Activos Corrientes"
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
            Registrar Activo
          </button>
        </PageHeader>

        <div className="max-w-4xl bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <DataTable
            data={otros}
            columns={columns}
            loading={isLoading}
            emptyTitle="No hay otros activos"
            emptyDescription="Aquí aparecerán las cuentas por cobrar que no clasifican en Clientes o Empleados."
          />
        </div>
      </div>

      <RegistrarActivoCorrienteModal
        isOpen={isAdding}
        onClose={() => setIsAdding(false)}
      />
    </DashboardLayout>
  );
}
