"use client";

import { useState, useMemo } from "react";
import DashboardLayout from "@/components/ui/layout";
import { DataTable } from "@/components/shared/dataTable/dataTable";
import { useAccountant } from "@/features/contable/hooks/useAccountant";
import { PageHeader } from "@/components/shared/layout/PageHeader";
import { useNegocioStore } from "@/store/useNegocioStore";
import { getReportId } from "@/features/contable/utils/reportUtils";
import {
  RiInboxLine,
  RiMedicineBottleLine,
  RiSearchLine,
} from "react-icons/ri";

const TABS = ["MEDICAMENTOS"];

export default function InventarioPage() {
  const [activeTab, setActiveTab] = useState("MEDICAMENTOS");
  const [searchTerm, setSearchTerm] = useState("");
  const selectedNegocio = useNegocioStore((s) => s.selectedNegocio);

  const id_doc = getReportId(selectedNegocio?.id);

  // --- Hook de Datos ---
  const { useReporte } = useAccountant(id_doc);
  const { data: reporte, isLoading: isLoadingReporte } = useReporte();

  // --- Consolidación de Datos ---
  const tableData = useMemo(() => {
    if (!reporte) return [];
    const r = Array.isArray(reporte) ? reporte[0] : reporte;

    const rawItems =
      r?.inventario?.medicamentos ||
      r?.inventario?.items ||
      r?.activos?.inventario?.medicamentos ||
      (r as any)?.data?.inventario?.medicamentos ||
      [];

    const mapped = rawItems.map((item: any, idx: number) => ({
      id: item.id || `inv-${idx}`,
      nombre: (
        item.categoria ||
        item.nombre ||
        item.name ||
        "Producto sin nombre"
      ).toUpperCase(),
      cantidad: Number(item.cantidad || item.stock || item.unidades || 0),
    }));

    if (!searchTerm) return mapped;
    return mapped.filter((i: any) =>
      i.nombre.toLowerCase().includes(searchTerm.toLowerCase()),
    );
  }, [reporte, searchTerm]);

  // --- Columnas Elegantes ---
  const COLUMNS = [
    {
      header: "PRODUCTO / CATEGORÍA",
      key: "nombre",
      className: "py-6 pl-8",
      render: (row: any) => (
        <div className="flex items-center gap-4">
          <div className="size-10 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center border border-indigo-100/50 shadow-sm">
            <RiMedicineBottleLine size={20} />
          </div>
          <span className="font-black text-slate-800 tracking-tight text-sm">
            {row.nombre}
          </span>
        </div>
      ),
    },
    {
      header: "STOCK ACTUAL",
      key: "cantidad",
      className: "text-right pr-8",
      render: (row: any) => (
        <div className="flex items-center justify-end gap-5">
          <span
            className={`text-[10px] font-black px-3 py-1.2 rounded-lg tracking-widest ${
              row.cantidad > 0
                ? "bg-emerald-50 text-emerald-600 border border-emerald-100"
                : "bg-rose-50 text-rose-600 border border-rose-100"
            }`}
          >
            {row.cantidad > 0 ? "DISPONIBLE" : "AGOTADO"}
          </span>
          <div className="bg-[#F8FAFC] border border-slate-100 px-5 py-2.5 rounded-2xl min-w-[120px] shadow-inner">
            <span className="text-indigo-600 font-black text-xl leading-none">
              {row.cantidad}
            </span>
            <span className="text-[10px] text-slate-400 font-bold ml-2 uppercase tracking-tighter">
              und
            </span>
          </div>
        </div>
      ),
    },
    {
      header: "ACCIONES",
      key: "id",
      className: "text-right pr-8 w-[100px]",
      render: () => (
        <div className="text-slate-300 font-bold text-[10px] italic">
          Ver más
        </div>
      ),
    },
  ];

  return (
    <DashboardLayout>
      <div className="p-8 space-y-10 w-full mx-auto">
        <PageHeader
          title="Inventario de Activos"
          negocioName={selectedNegocio?.name}
        />

        {/* Header de Tabla: Filtros y Tabs */}
        <div className="space-y-6">
          <div className="flex bg-slate-100/50 p-1.5 rounded-2xl w-fit">
            {TABS.map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className="px-10 py-2.5 rounded-xl text-xs font-black transition-all bg-white text-[#0061FF] shadow-md border border-slate-100"
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        {/* Tabla Contenedora */}
        <div className="bg-white rounded-[2.5rem] shadow-2xl shadow-blue-900/5 border border-slate-100 overflow-hidden min-h-[500px]">
          {isLoadingReporte ? (
            <div className="py-40 flex flex-col items-center justify-center">
              <div className="size-14 border-[5px] border-slate-50 border-t-indigo-500 rounded-full animate-spin" />
              <p className="mt-6 text-slate-400 text-[10px] font-black uppercase tracking-[0.3em]">
                Cargando...
              </p>
            </div>
          ) : tableData.length > 0 ? (
            <div className="p-2">
              <DataTable
                data={tableData}
                columns={COLUMNS}
                loading={isLoadingReporte}
              />
            </div>
          ) : (
            <div className="py-40 flex flex-col items-center justify-center text-center">
              <RiInboxLine size={50} className="text-slate-200 mb-4" />
              <h3 className="text-slate-800 font-bold text-lg">
                No hay registros
              </h3>
              <p className="text-slate-400 text-sm mt-1">
                Intenta con otro periodo o verifica la conexión.
              </p>
            </div>
          )}
        </div>

        {/* Footer info (Subtle) */}
        <div className="flex justify-between items-center px-4">
          <p className="text-[10px] text-slate-300 font-bold uppercase tracking-widest">
            Mostrando {tableData.length} resultados
          </p>
          <p className="text-[9px] text-slate-200 font-mono italic">
            Ref: {id_doc}
          </p>
        </div>
      </div>
    </DashboardLayout>
  );
}
