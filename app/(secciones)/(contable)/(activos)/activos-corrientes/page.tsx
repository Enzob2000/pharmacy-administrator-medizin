"use client";

import { useState, useMemo, useEffect } from "react";
import DashboardLayout from "@/components/ui/layout/layout";
import { DataTable } from "@/components/shared/dataTable/dataTable";
import RegistrarActivoCorrienteModal from "@/features/contable/activos/components/activos-corrientes/CrearActivoCorrienteModal";
import { PageHeader } from "@/components/shared/layout/PageHeader";
import { RiAddLine } from "react-icons/ri";
import { usePharmacyStore } from "@/store/usePharmaciesStore";
import { useAccountant } from "@/features/contable/hooks/useAccountant";

export default function ActivosCorrientesPage() {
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
    "Activos Corrientes",
  );

  const secciones = useMemo(() => {
    return {
      isrl_retencion: (movements || [])
        .filter((m) => m.concepto.startsWith("ISLR Retenido"))
        .map((m) => ({ nombre: m.concepto, monto: m.monto })),
      isrl_anticipo: (movements || [])
        .filter((m) => m.concepto.startsWith("ISLR Anticipo"))
        .map((m) => ({ nombre: m.concepto, monto: m.monto })),
      iva_debito: (movements || [])
        .filter((m) => m.concepto === "IVA Débito (Ventas)")
        .map((m) => ({ nombre: m.concepto, monto: m.monto })),
      iva_credito: (movements || [])
        .filter((m) => m.concepto === "IVA Crédito (Compras)")
        .map((m) => ({ nombre: m.concepto, monto: m.monto })),
    };
  }, [movements]);

  const moneyColumns = [
    {
      header: "CONCEPTO",
      key: "nombre",
      align: "left" as const,
      headerClassName:
        "text-left px-6 text-[10px] font-black text-white uppercase tracking-widest w-[60%]",
      className: "text-left px-6 py-4 w-[60%]",
      render: (item: any) => (
        <span className="font-bold text-gray-800 text-xs uppercase">
          {item.nombre}
        </span>
      ),
    },
    {
      header: "MONTO ($)",
      key: "monto",
      align: "right" as const,
      headerClassName:
        "text-right px-6 text-[10px] font-black text-white uppercase tracking-widest w-[40%]",
      className: "text-right px-6 py-4 w-[40%]",
      render: (item: any) => (
        <span className="font-black text-gray-800 text-sm tabular-nums">
          ${" "}
          {Number(item.monto || item.iva_a_declarar).toLocaleString(undefined, {
            minimumFractionDigits: 2,
          })}
        </span>
      ),
    },
  ];

  const ivaColumns = [
    { header: "BASE IMPONIBLE", key: "base_imponible", align: "left" as const },
    ...moneyColumns.slice(1),
  ];

  return (
    <DashboardLayout>
      <div className="flex-1 p-8 md:p-12 overflow-y-auto animate-in fade-in duration-500">
        <PageHeader
          title="Impuestos / Activos Corrientes"
          pharmacyName={selectedPharmacy?.name}
        >
          <button
            onClick={() => setIsAdding(true)}
            disabled={!selectedPharmacy}
            className="bg-[#0061FF] text-white rounded-2xl px-10 py-4 font-bold flex items-center gap-3 shadow-xl active:scale-95"
          >
            <RiAddLine size={22} />
            Registrar ISLR
          </button>
        </PageHeader>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {isLoading ? (
            <div className="col-span-full text-center p-20 text-blue-500 font-bold animate-pulse">
              Cargando datos...
            </div>
          ) : (
            <>
              {/* Sección ISRL */}
              <SeccionTabla
                title="ISLR Retenido"
                data={secciones.isrl_retencion}
                columns={moneyColumns}
              />
              <SeccionTabla
                title="ISLR Anticipo"
                data={secciones.isrl_anticipo}
                columns={moneyColumns}
              />

              {/* Sección IVA */}
              <SeccionTabla
                title="IVA Débito (Ventas)"
                data={secciones.iva_debito}
                columns={moneyColumns}
              />
              <SeccionTabla
                title="IVA Crédito (Compras)"
                data={secciones.iva_credito}
                columns={moneyColumns}
              />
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

function SeccionTabla({ title, data, columns }: any) {
  return (
    <div className="bg-white p-2 rounded-[2rem] shadow-2xl shadow-blue-900/5 border border-gray-100 space-y-2 overflow-hidden">
      <div className="px-6 py-4 bg-slate-50/50 border-b border-slate-100">
        <h3 className="text-blue-600 font-black text-[10px] uppercase tracking-widest flex items-center gap-2">
          <div className="size-2 bg-blue-500 rounded-full animate-pulse" />
          {title}
        </h3>
      </div>
      <DataTable
        data={data}
        columns={columns}
        loading={false}
        emptyTitle={`Sin registros`}
      />
    </div>
  );
}
