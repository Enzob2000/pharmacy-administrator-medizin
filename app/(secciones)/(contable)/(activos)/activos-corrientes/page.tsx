"use client";

import { useState, useMemo } from "react";
import DashboardLayout from "@/components/ui/layout";
import { DataTable } from "@/components/shared/dataTable/dataTable";
import RegistrarActivoCorrienteModal from "@/features/contable/activos/components/activos-corrientes/CrearActivoCorrienteModal";
import { PageHeader } from "@/components/shared/layout/PageHeader";
import { RiAddLine } from "react-icons/ri";
import { useNegocioStore } from "@/store/useNegocioStore";
import { useAccountant } from "@/features/contable/hooks/useAccountant";
import { getReportId } from "@/features/contable/utils/reportUtils";

export default function ActivosCorrientesPage() {
  const [isAdding, setIsAdding] = useState(false);
  const selectedNegocio = useNegocioStore((s) => s.selectedNegocio);

  const id_doc = getReportId(selectedNegocio?.id);

  // --- Hook de Reporte Maestro ---
  const { useReporte } = useAccountant(id_doc);
  const { data: reporte, isLoading } = useReporte();

  // --- Consolidación de Datos ---
  const secciones = useMemo(() => {
    if (!reporte)
      return {
        isrl_retencion: [],
        isrl_anticipo: [],
        iva_debito: [],
        iva_credito: [],
      };

    const r: any = Array.isArray(reporte) ? reporte[0] : reporte;

    // Normalización de movimientos para ISRL
    const movimientos = r?.movimientos || r?.data?.movimientos || [];

    return {
      isrl_retencion: movimientos
        .filter((m: any) => m.concepto?.includes("ISLR Retenido"))
        .map((m: any) => ({ id: m.id, nombre: m.concepto, monto: m.monto })),

      isrl_anticipo: movimientos
        .filter((m: any) => m.concepto?.includes("ISLR Anticipo"))
        .map((m: any) => ({ id: m.id, nombre: m.concepto, monto: m.monto })),

      // IVA: Priorizamos los totales calculados del reporte
      iva_debito:
        r?.iva_debito || r?.totales?.iva_debito
          ? [
              {
                id: "iva-d",
                nombre: "IVA Débito (Ventas del Mes)",
                monto: r.iva_debito || r.totales.iva_debito,
              },
            ]
          : [],

      iva_credito:
        r?.iva_credito || r?.totales?.iva_credito
          ? [
              {
                id: "iva-c",
                nombre: "IVA Crédito (Compras del Mes)",
                monto: r.iva_credito || r.totales.iva_credito,
              },
            ]
          : [],
    };
  }, [reporte]);

  // --- Columnas con Alineación Perfecta ---
  const COLUMNS = [
    {
      header: "CONCEPTO",
      key: "nombre",
      // Forzamos el alineado a la izquierda con padding
      className: "text-left pl-8 py-5 w-[65%]",
      render: (row: any) => (
        <span className="font-bold text-slate-700 text-[11px] uppercase tracking-tight">
          {row.nombre}
        </span>
      ),
    },
    {
      header: "MONTO TOTAL",
      key: "monto",
      // Alineación a la derecha con padding constante para que la columna sea simétrica
      className: "text-right pr-10 py-5 w-[35%]",
      render: (row: any) => (
        <div className="inline-flex items-baseline gap-1">
          <span className="text-[10px] font-bold text-slate-400">$</span>
          <span className="font-black text-indigo-600 text-sm tabular-nums tracking-tight">
            {Number(row.monto || 0).toLocaleString("en-US", {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}
          </span>
        </div>
      ),
    },
  ];

  return (
    <DashboardLayout>
      <div className="flex-1 p-8 md:p-12 w-full mx-auto animate-in fade-in duration-500">
        <PageHeader
          title="Impuestos y Activos Corrientes"
          negocioName={selectedNegocio?.name}
        >
          <button
            onClick={() => setIsAdding(true)}
            className="bg-[#0061FF] hover:bg-blue-700 text-white rounded-2xl px-8 py-4 font-black text-[10px] uppercase tracking-[0.2em] flex items-center gap-3 shadow-xl shadow-blue-200 transition-all active:scale-95"
          >
            <RiAddLine size={18} />
            Registrar ISRL
          </button>
        </PageHeader>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 mt-12">
          {isLoading ? (
            <div className="col-span-full py-40 flex flex-col items-center justify-center">
              <div className="size-12 border-[3px] border-slate-100 border-t-blue-600 rounded-full animate-spin" />
              <p className="mt-4 text-slate-400 text-[10px] font-black uppercase tracking-[0.4em]">
                Sincronizando...
              </p>
            </div>
          ) : (
            <>
              <SeccionContenedora
                title="Retenciones ISLR"
                data={secciones.isrl_retencion}
                columns={COLUMNS}
              />
              <SeccionContenedora
                title="Anticipos ISLR"
                data={secciones.isrl_anticipo}
                columns={COLUMNS}
              />
              <SeccionContenedora
                title="IVA Débito"
                data={secciones.iva_debito}
                columns={COLUMNS}
                highlight
              />
              <SeccionContenedora
                title="IVA Crédito"
                data={secciones.iva_credito}
                columns={COLUMNS}
                highlight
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

// --- Componente de Tabla Interna ---
function SeccionContenedora({ title, data, columns, highlight = false }: any) {
  return (
    <div
      className={`bg-white rounded-[2rem] shadow-sm border ${highlight ? "border-blue-100 bg-blue-50/5" : "border-slate-100"} overflow-hidden transition-all hover:shadow-md`}
    >
      <div
        className={`px-8 py-5 border-b border-slate-100 flex justify-between items-center ${highlight ? "bg-blue-50/30" : "bg-slate-50/30"}`}
      >
        <h3 className="text-slate-900 font-black text-[11px] uppercase tracking-[0.15em] flex items-center gap-2">
          <span
            className={`size-1.5 rounded-full ${highlight ? "bg-blue-500 animate-pulse" : "bg-slate-400"}`}
          />
          {title}
        </h3>
        <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">
          {data.length} registros
        </span>
      </div>
      <div className="p-2">
        <DataTable
          data={data}
          columns={columns}
          loading={false}
          emptyTitle="Sin movimientos"
        />
      </div>
    </div>
  );
}
