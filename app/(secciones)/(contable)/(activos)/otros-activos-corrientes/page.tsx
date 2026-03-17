"use client";

import { useState, useMemo } from "react";
import DashboardLayout from "@/components/ui/layout/layout";
import { DataTable } from "@/components/shared/dataTable/dataTable";
import { useAccountant } from "@/features/contable/hooks/useAccountant";
import RegistrarCuentaPorCobrarModal from "@/features/contable/activos/components/cuentas-por-pagar/RegistrarCuentaPorPagar";
import { usePharmacyStore } from "@/store/usePharmaciesStore";
import { PageHeader } from "@/components/shared/layout/PageHeader";
import { RiAddLine } from "react-icons/ri";

export default function OtrosActivosCorrientesPage() {
  const [isAdding, setIsAdding] = useState(false);
  const selectedPharmacy = usePharmacyStore((s) => s.selectedPharmacy);

  const date = new Date();
  const periodoActual = `${date.getFullYear()}_${String(date.getMonth() + 1).padStart(2, "0")}`;

  const cleanId = selectedPharmacy?.id?.split(":")[1] || selectedPharmacy?.id;
  const id_doc = cleanId ? `${cleanId}_${periodoActual}` : "";

  // 2. New Unified Hook
  const { useMovements } = useAccountant(id_doc);

  const { data: movements = [], isLoading } = useMovements(
    "Activo",
    "Cuentas por Cobrar",
  );

  // Mapeo de datos (Filtramos lo que NO es Clientes o Empleados)
  const otros = useMemo(() => {
    return (movements || [])
      .filter(
        (m) =>
          !m.concepto.startsWith("Clientes") &&
          !m.concepto.startsWith("Empleados"),
      )
      .map((m) => ({
        ...m,
        id: m.id?.key?.String || m.fecha_registro,
        nombre: m.concepto,
      }));
  }, [movements]);

  const columns = [
    {
      header: "NOMBRE DEL ACTIVO CORRIENTE",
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
      header: "MONTO TOTAL",
      key: "monto",
      align: "right" as const,
      headerClassName:
        "text-right px-10 text-[10px] font-black text-white uppercase tracking-widest w-[40%]",
      className: "text-right px-10 py-6 w-[40%]",
      render: (item: any) => (
        <span className="font-black text-gray-800 text-sm tabular-nums">
          ${" "}
          {Number(item.monto).toLocaleString(undefined, {
            minimumFractionDigits: 2,
          })}
        </span>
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
            className="bg-[#0061FF] text-white rounded-2xl px-10 py-4 font-bold flex items-center gap-3 shadow-xl active:scale-95"
          >
            <RiAddLine
              className="group-hover:rotate-90 transition-transform duration-300"
              size={22}
            />
            Registrar Activo
          </button>
        </PageHeader>

        <div className="bg-white rounded-[2.5rem] shadow-2xl shadow-blue-900/5 border border-gray-100 overflow-hidden relative">
          <DataTable
            data={otros}
            columns={columns}
            loading={isLoading}
            emptyTitle="No hay otros activos"
            emptyDescription="Aquí aparecerán las cuentas por cobrar que no clasifican en Clientes o Empleados."
          />
        </div>
      </div>

      <RegistrarCuentaPorCobrarModal
        isOpen={isAdding}
        onClose={() => setIsAdding(false)}
      />
    </DashboardLayout>
  );
}
