"use client";

import { useState, useMemo, useEffect } from "react";
import DashboardLayout from "@/components/ui/layout/layout";
import { DataTable } from "@/components/shared/dataTable/dataTable";
import RegistrarServicioPagarModal from "@/features/contable/pasivos/components/servicioPagar/CrearServicioPagarModal";
import { usePharmacyStore } from "@/store/usePharmaciesStore";
import { useApiQuery } from "@/hooks/useApi";
import { HiOutlineClock, HiCheckCircle } from "react-icons/hi";
import { CgSpinnerTwo } from "react-icons/cg";

import { PageHeader } from "@/components/shared/layout/PageHeader";
import { RiAddLine } from "react-icons/ri";

export default function ServicioPagarPage() {
  const [isAdding, setIsAdding] = useState(false);
  const [activeTab, setActiveTab] = useState<"pendientes" | "pagados">(
    "pendientes",
  );
  const [isSwitching, setIsSwitching] = useState(false);

  const selectedPharmacy = usePharmacyStore((s) => s.selectedPharmacy);

  // --- EFECTO DE TRANSICIÓN ---
  useEffect(() => {
    setIsSwitching(true);
    const timer = setTimeout(() => setIsSwitching(false), 300);
    return () => clearTimeout(timer);
  }, [activeTab]);

  const date = new Date();
  const periodoActual = `${date.getFullYear()}_${String(date.getMonth() + 1).padStart(2, "0")}`;

  const { data, isLoading } = useApiQuery<any>(
    ["reporte-mensual", selectedPharmacy?.id, periodoActual],
    `/admin/reportes/${selectedPharmacy?.id}_${periodoActual}`,
    { enabled: !!selectedPharmacy?.id },
  );

  const serviciosRaw = data?.pasivos?.servicios_por_pagar || [];

  // Filtrado por Tabs
  const pendientes = useMemo(
    () => serviciosRaw.filter((s: any) => !s.pagado),
    [serviciosRaw],
  );
  const pagados = useMemo(
    () => serviciosRaw.filter((s: any) => s.pagado),
    [serviciosRaw],
  );

  const currentData = activeTab === "pendientes" ? pendientes : pagados;
  const totalCosto = useMemo(
    () =>
      currentData.reduce(
        (sum: number, item: any) => sum + (item.monto || 0),
        0,
      ),
    [currentData],
  );

  const columns = [
    {
      header: "NOMBRE",
      key: "nombre",
      align: "left" as const,
    },
    {
      header: "COSTO",
      key: "monto",
      align: "right" as const,
      render: (item: any) => (
        <div className="text-right font-bold text-gray-600">
          ${" "}
          {(item.monto || 0).toLocaleString(undefined, {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          })}{" "}
          USD
        </div>
      ),
    },
  ];

  const renderFooter = () => (
    <div className="flex justify-between items-center px-8 py-5 bg-[#0061FF] text-white">
      <div className="flex flex-col">
        <span className="text-[10px] font-black uppercase opacity-70 tracking-tighter">
          Total {activeTab}
        </span>
        <span className="text-xs font-bold uppercase">Servicios por pagar</span>
      </div>
      <span className="text-2xl font-black">
        ${" "}
        {totalCosto.toLocaleString(undefined, {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        })}
      </span>
    </div>
  );

  return (
    <DashboardLayout>
      <div className="p-8 md:p-12 animate-in fade-in duration-500">
        <PageHeader
          title="Servicios por Pagar"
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
            Agregar Servicio
          </button>
        </PageHeader>

        {/* Tabs */}
        <div className="flex items-center justify-between mb-6 border-b border-gray-100">
          <div className="flex gap-2 overflow-x-auto scrollbar-hide whitespace-nowrap -mb-px">
            <button
              onClick={() => setActiveTab("pendientes")}
              className={`pb-4 px-6 text-sm font-bold transition-all flex items-center gap-2 flex-shrink-0 ${
                activeTab === "pendientes"
                  ? "text-blue-600 border-b-4 border-blue-600"
                  : "text-gray-400 hover:text-gray-600"
              }`}
            >
              <HiOutlineClock size={20} /> Por Pagar
              <span className="ml-1 px-2 py-0.5 bg-blue-50 text-[10px] rounded-md">
                {pendientes.length}
              </span>
            </button>
            <button
              onClick={() => setActiveTab("pagados")}
              className={`pb-4 px-6 text-sm font-bold transition-all flex items-center gap-2 flex-shrink-0 ${
                activeTab === "pagados"
                  ? "text-blue-600 border-b-4 border-blue-600"
                  : "text-gray-400 hover:text-gray-600"
              }`}
            >
              <HiCheckCircle size={20} /> Pagados
              <span className="ml-1 px-2 py-0.5 bg-gray-50 text-[10px] rounded-md">
                {pagados.length}
              </span>
            </button>
          </div>
          {(isSwitching || isLoading) && (
            <div className="pb-4 pr-4 flex-shrink-0">
              <CgSpinnerTwo className="animate-spin text-blue-600" size={24} />
            </div>
          )}
        </div>

        <div className="max-w-2xl bg-white rounded-3xl shadow-2xl shadow-blue-900/5 border border-gray-50 overflow-hidden relative">
          <DataTable
            data={currentData}
            columns={columns}
            loading={isLoading}
            renderFooter={renderFooter}
            emptyTitle={`Sin servicios ${activeTab}`}
            emptyDescription="No se encontraron servicios registrados."
          />
        </div>
      </div>

      <RegistrarServicioPagarModal
        isOpen={isAdding}
        onClose={() => setIsAdding(false)}
      />
    </DashboardLayout>
  );
}
