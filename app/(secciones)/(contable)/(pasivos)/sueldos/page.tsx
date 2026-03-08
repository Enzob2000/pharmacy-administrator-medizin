"use client";

import { useState, useMemo, useEffect } from "react";
import DashboardLayout from "@/components/ui/layout/layout";
import { DataTable } from "@/components/shared/dataTable/dataTable";
import RegistrarSueldoModal from "@/features/contable/pasivos/components/sueldos/CrearSueldoModal";
import { usePharmacyStore } from "@/store/usePharmaciesStore";
import { useApiQuery } from "@/hooks/useApi";
import { HiOutlineUserGroup, HiOutlineDocumentText } from "react-icons/hi";
import { CgSpinnerTwo } from "react-icons/cg";
import { RiAddLine } from "react-icons/ri";
import { ReporteFinanciero } from "@/features/contable/types/activos.constans";
import { PageHeader } from "@/components/shared/layout/PageHeader";

export default function SueldosPage() {
  const [isAdding, setIsAdding] = useState(false);
  const [activeTab, setActiveTab] = useState<"sueldo" | "liquidacion">(
    "sueldo",
  );
  const [isSwitching, setIsSwitching] = useState(false);

  const selectedPharmacy = usePharmacyStore((s) => s.selectedPharmacy);

  const date = new Date();
  const periodoActual = `${date.getFullYear()}_${String(date.getMonth() + 1).padStart(2, "0")}`;

  const { data, isLoading } = useApiQuery<ReporteFinanciero>(
    ["reporte-mensual", selectedPharmacy?.id, periodoActual],
    `/admin/reportes/${selectedPharmacy?.id}_${periodoActual}`,
    { enabled: !!selectedPharmacy?.id },
  );

  useEffect(() => {
    setIsSwitching(true);
    const timer = setTimeout(() => setIsSwitching(false), 300);
    return () => clearTimeout(timer);
  }, [activeTab]);

  // --- AJUSTE DE FILTRADO ---
  // Extraemos la data. Si el backend los manda juntos, filtramos;
  // si los manda separados, apuntamos a la llave correcta.
  const sueldosData = useMemo(
    () => data?.pasivos?.sueldo_liquidacion.sueldos || [],
    [data],
  );
  const liquidacionesData = useMemo(
    () => data?.pasivos?.sueldo_liquidacion.liquidaciones || [],
    [data],
  );

  const currentData = useMemo(
    () => (activeTab === "sueldo" ? sueldosData : liquidacionesData),
    [activeTab, sueldosData, liquidacionesData],
  );

  // Reducción del total asegurando que el item no sea undefined
  const total = useMemo(
    () =>
      currentData.reduce(
        (sum: number, item: any) => sum + (Number(item.monto) || 0),
        0,
      ),
    [currentData],
  );

  const columns = [
    { header: "BENEFICIARIO", key: "nombre", align: "left" as const },
    {
      header: "MONTO TOTAL",
      key: "monto",
      align: "right" as const,
      render: (item: any) => (
        <div className="text-right font-bold text-gray-600">
          {(Number(item.monto) || 0).toLocaleString(undefined, {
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
          Total Acumulado
        </span>
        <span className="text-xs font-bold uppercase">
          {activeTab === "sueldo" ? "Sueldos" : "Liquidaciones"} del mes
        </span>
      </div>
      <span className="text-2xl font-black">
        ${" "}
        {total.toLocaleString(undefined, {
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
          title="Sueldos y Liquidaciones"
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
            Registrar Pago
          </button>
        </PageHeader>

        <div className="flex items-center justify-between mb-6 border-b border-gray-100">
          <div className="flex gap-2 overflow-x-auto scrollbar-hide whitespace-nowrap -mb-px">
            <button
              onClick={() => setActiveTab("sueldo")}
              className={`pb-4 px-6 text-sm font-bold transition-all flex items-center gap-2 ${
                activeTab === "sueldo"
                  ? "text-blue-600 border-b-4 border-blue-600"
                  : "text-gray-400 hover:text-gray-600"
              }`}
            >
              <HiOutlineUserGroup size={20} /> Sueldos
              <span className="ml-1 px-2 py-0.5 bg-blue-50 text-[10px] rounded-md">
                {sueldosData.length}
              </span>
            </button>
            <button
              onClick={() => setActiveTab("liquidacion")}
              className={`pb-4 px-6 text-sm font-bold transition-all flex items-center gap-2 ${
                activeTab === "liquidacion"
                  ? "text-blue-600 border-b-4 border-blue-600"
                  : "text-gray-400 hover:text-gray-600"
              }`}
            >
              <HiOutlineDocumentText size={20} /> Liquidaciones
              <span className="ml-1 px-2 py-0.5 bg-gray-50 text-[10px] rounded-md">
                {liquidacionesData.length}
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
          <div
            className={`${isSwitching ? "opacity-30" : "opacity-100"} transition-opacity duration-300`}
          >
            <DataTable
              data={currentData}
              columns={columns}
              loading={isLoading}
              renderFooter={renderFooter}
            />
          </div>
        </div>
      </div>

      <RegistrarSueldoModal
        isOpen={isAdding}
        onClose={() => setIsAdding(false)}
      />
    </DashboardLayout>
  );
}
