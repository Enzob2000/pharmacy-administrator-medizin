"use client";

import { useState, useMemo } from "react";
import { DataTable } from "@/components/shared/dataTable/dataTable";
import DashboardLayout from "@/components/ui/layout/layout";
import { usePharmacyStore } from "@/store/usePharmaciesStore";
import { useApiQuery } from "@/hooks/useApi";
import { useAccountant } from "@/features/contable/hooks/useAccountant";
import { RegistrarBancoModal } from "@/features/contable/activos/components/bancos/RegistarBancoModal";
import { RiAddLine } from "react-icons/ri";
import { PageHeader } from "@/components/shared/layout/PageHeader";
import { usePermissions } from "@/hooks/usePermissions";

const COLUMNS = [
  {
    header: "INSTITUCIÓN BANCARIA",
    key: "concepto",
    align: "left" as const,
    headerClassName:
      "text-left px-10 text-[10px] font-black text-white uppercase tracking-widest w-[40%]",
    className: "text-left px-10 py-6 w-[40%]",
    render: (item: any) => (
      <span className="font-bold text-gray-800 text-xs uppercase">
        {item.concepto}
      </span>
    ),
  },
  {
    header: "NÚMERO DE CUENTA",
    key: "numero_cuenta",
    align: "center" as const,
    headerClassName:
      "text-center px-6 text-[10px] font-black text-white uppercase tracking-widest w-[30%]",
    className: "text-center px-6 py-6 w-[30%]",
    render: (item: any) => (
      <span className="font-bold text-gray-600 text-xs tabular-nums">
        {item.detalles_factura?.numero_factura || "---"}
      </span>
    ),
  },
  {
    header: "RIF / IDENTIFICACIÓN",
    key: "rif",
    align: "right" as const,
    headerClassName:
      "text-right px-10 text-[10px] font-black text-white uppercase tracking-widest w-[30%]",
    className: "text-right px-10 py-6 w-[30%]",
    render: (item: any) => (
      <span className="font-bold text-gray-500 text-xs">
        {item.detalles_factura?.rif || "---"}
      </span>
    ),
  },
];

export default function BancosPage() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const selectedPharmacy = usePharmacyStore((s) => s.selectedPharmacy);
  const { canCreateInAccounting, isReadOnly } = usePermissions();

  const date = new Date();
  const periodoActual = `${date.getFullYear()}_${String(date.getMonth() + 1).padStart(2, "0")}`;
  const cleanId = selectedPharmacy?.id?.split(":")[1] || selectedPharmacy?.id;
  const id_doc = cleanId ? `${cleanId}_${periodoActual}` : "";

  // 2. New Unified Hook
  const { useMovements } = useAccountant(id_doc);

  const { data: movements = [], isLoading } = useMovements("Activo", "Bancos");

  const bancos = movements;

  return (
    <DashboardLayout>
      <div className="p-8 md:p-12 animate-in fade-in duration-500">
        <PageHeader
          title="Cuentas Bancarias"
          pharmacyName={selectedPharmacy?.name}
        >
          {canCreateInAccounting && (
            <button
              onClick={() => setIsModalOpen(true)}
              className="bg-[#0061FF] text-white rounded-2xl px-10 py-4 font-bold flex items-center gap-3 shadow-xl active:scale-95"
            >
              <RiAddLine
                className="group-hover:rotate-90 transition-transform duration-300"
                size={22}
              />
              Agregar Banco
            </button>
          )}
        </PageHeader>

        {!selectedPharmacy ? (
          <div className="bg-white rounded-[3rem] p-20 flex flex-col items-center justify-center border-2 border-dashed border-gray-100 italic text-gray-400">
            Seleccione una farmacia para ver las cuentas bancarias
          </div>
        ) : (
          <div className="max-w-6xl bg-white rounded-[3rem] shadow-[0_40px_100px_rgba(0,0,0,0.04)] border border-gray-100/50 overflow-hidden backdrop-blur-sm">
            <DataTable
              data={bancos}
              columns={COLUMNS}
              loading={isLoading}
              searchLabel="Buscar banco o cuenta..."
              emptyTitle="No hay bancos registrados"
              emptyDescription="Agregue las cuentas bancarias de la farmacia para este periodo."
            />
          </div>
        )}
      </div>

      <RegistrarBancoModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </DashboardLayout>
  );
}
