"use client";

import { useState, useMemo } from "react";
import DashboardLayout from "@/components/ui/layout/layout";
import { DataTable } from "@/components/shared/dataTable/dataTable";
import RegistrarPasivoModal from "@/features/contable/pasivos/components/pasivo/CrearPasivoModal";
import { usePharmacyStore } from "@/store/usePharmaciesStore";
import { useApiQuery, useApiMutation } from "@/hooks/useApi";
import { useQueryClient } from "@tanstack/react-query";
import {
  HiCheck,
  HiOutlineCheck,
  HiOutlineClock,
  HiCheckCircle,
} from "react-icons/hi";

export default function PasivoPage() {
  const [isAdding, setIsAdding] = useState(false);
  const [activeTab, setActiveTab] = useState<"pendientes" | "pagados">(
    "pendientes",
  );

  const selectedPharmacy = usePharmacyStore((s) => s.selectedPharmacy);
  const queryClient = useQueryClient();

  const date = new Date();
  const periodoActual = `${date.getFullYear()}_${String(date.getMonth() + 1).padStart(2, "0")}`;
  const id_doc = `${selectedPharmacy?.id}_${periodoActual}`;

  const { data, isLoading } = useApiQuery<any>(
    ["reporte-mensual", selectedPharmacy?.id, periodoActual],
    `/admin/reportes/${id_doc}`,
    { enabled: !!selectedPharmacy?.id },
  );

  const rawPasivos = data?.pasivos?.cuentas_por_pagar || [];

  // --- FILTROS DINÁMICOS POR TABS ---
  const pendientes = useMemo(
    () => rawPasivos.filter((p: any) => !p.pagado),
    [rawPasivos],
  );
  const pagados = useMemo(
    () => rawPasivos.filter((p: any) => p.pagado),
    [rawPasivos],
  );

  const currentData = activeTab === "pendientes" ? pendientes : pagados;
  const totalMonto = useMemo(
    () =>
      currentData.reduce(
        (sum: number, item: any) => sum + (item.monto || 0),
        0,
      ),
    [currentData],
  );

  const { mutate: pagarCuenta } = useApiMutation("put", "");

  const handleMarcarComoPagado = (nombreEmpresa: string) => {
    pagarCuenta(
      {
        url: `/admin/reportes/${id_doc}/pasivos/cuenta-por-pagar/pagar`,
        body: { nombre_empresa: nombreEmpresa },
      },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: ["reporte-mensual"] });
        },
      },
    );
  };

  const columns = [
    { header: "NOMBRE DE LA EMPRESA", key: "nombre_empresa" },
    {
      header: "MONTO",
      key: "monto",
      render: (item: any) => (
        <div className="text-right font-bold text-gray-600">
          {(item.monto || 0).toLocaleString(undefined, {
            minimumFractionDigits: 2,
          })}{" "}
          USD
        </div>
      ),
    },
    {
      header: "ESTADO / ACCIÓN",
      key: "accion",
      render: (item: any) => (
        <div className="flex justify-center">
          {item.pagado ? (
            <div className="flex items-center gap-1.5 px-3 py-1 bg-green-100 text-green-700 rounded-full text-[10px] font-black uppercase tracking-widest shadow-sm">
              <HiOutlineCheck size={14} /> Pagado
            </div>
          ) : (
            <button
              onClick={() => handleMarcarComoPagado(item.nombre_empresa)}
              className="flex items-center gap-2 px-4 py-1.5 bg-blue-600 text-white hover:bg-blue-700 rounded-lg transition-all active:scale-95 text-[10px] font-bold uppercase shadow-md shadow-blue-100"
            >
              <HiCheck size={16} /> Marcar Pago
            </button>
          )}
        </div>
      ),
    },
  ];

  return (
    <DashboardLayout>
      <div className="p-8 animate-in fade-in duration-500">
        <div className="flex justify-between items-end mb-8">
          <div className="animate-in slide-in-from-left duration-500">
            <h2 className="text-3xl font-black text-gray-800 tracking-tight">
              Pasivos
            </h2>
            <p className="text-sm font-medium text-blue-500 uppercase tracking-widest flex items-center gap-2">
              <span className="opacity-70">Farmacia:</span>{" "}
              {selectedPharmacy?.name || "Sin farmacia seleccionada"}
            </p>
          </div>
          <button
            onClick={() => setIsAdding(true)}
            disabled={!selectedPharmacy}
            className="bg-[#0061FF] text-white hover:bg-blue-700 rounded-2xl px-8 py-3 font-bold text-sm flex items-center gap-2 shadow-lg active:scale-95 transition-all disabled:opacity-50"
          >
            + Nueva Factura
          </button>
        </div>

        {/* --- NAVEGACIÓN DE TABS --- */}
        <div className="flex items-center justify-between mb-6 border-b border-gray-100">
          <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-hide whitespace-nowrap">
            <button
              onClick={() => setActiveTab("pendientes")}
              className={`pb-4 px-4 text-sm font-bold transition-all flex items-center gap-2 ${
                activeTab === "pendientes"
                  ? "text-blue-600 border-b-4 border-blue-600"
                  : "text-gray-400 hover:text-gray-600"
              }`}
            >
              <HiOutlineClock size={18} /> Pendientes ({pendientes.length})
            </button>
            <button
              onClick={() => setActiveTab("pagados")}
              className={`pb-4 px-4 text-sm font-bold transition-all flex items-center gap-2 ${
                activeTab === "pagados"
                  ? "text-blue-600 border-b-4 border-blue-600"
                  : "text-gray-400 hover:text-gray-600"
              }`}
            >
              <HiCheckCircle size={18} /> Pagados ({pagados.length})
            </button>
          </div>
        </div>

        <div className="max-w-4xl bg-white rounded-2xl shadow-xl shadow-blue-900/5 border border-gray-50 overflow-hidden">
          <DataTable
            data={currentData}
            columns={columns}
            loading={isLoading}
            renderFooter={() => (
              <div className="flex justify-between items-center px-8 py-4 bg-gray-50/80 border-t border-gray-100 font-bold">
                <span className="text-xs text-gray-500 uppercase tracking-widest">
                  Total {activeTab}
                </span>
                <span
                  className={`text-lg ${activeTab === "pendientes" ? "text-red-500" : "text-green-600"}`}
                >
                  ${" "}
                  {totalMonto.toLocaleString(undefined, {
                    minimumFractionDigits: 2,
                  })}
                </span>
              </div>
            )}
          />
        </div>
      </div>

      <RegistrarPasivoModal
        isOpen={isAdding}
        onClose={() => setIsAdding(false)}
      />
    </DashboardLayout>
  );
}
