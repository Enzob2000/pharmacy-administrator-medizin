"use client";

import { useState, useCallback, useRef, useMemo } from "react";
import { DataTable } from "@/components/shared/dataTable/dataTable";
import DashboardLayout from "@/components/ui/layout/layout";
import {
  columns,
  columnsChica,
  FILTER_CONFIG,
} from "@/features/contable/activos/components/caja/types/facturas.constans";
import { FilterGeneral } from "@/components/shared/dataTable/FilterGeneral";
import { RegistrarFacturaModal } from "@/features/contable/activos/components/caja/components/RegistrarFacturaModal";
import {
  HiRefresh,
  HiOutlineCash,
  HiOutlineDocumentText,
} from "react-icons/hi";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { FilterButton } from "@/components/shared/buttons/FilterButton";
import { ActionButton } from "@/components/shared/buttons/ActionButton";
import { usePharmacyStore } from "@/store/usePharmaciesStore";
import { useApiQuery, useApiMutation } from "@/hooks/useApi";
import { ReporteFinanciero } from "@/features/contable/types/activos.constans";
import { PageHeader } from "@/components/shared/layout/PageHeader";
import { RiAddLine, RiFolderOpenLine } from "react-icons/ri";
import { useQueryClient } from "@tanstack/react-query";
import { NotificationDialog } from "@/components/shared/modals/NotificationDialog";

const TABS = [
  { id: "GENERAL", label: "Caja General" },
  { id: "CHICA", label: "Caja Chica" },
] as const;

export default function CajaPage() {
  const [activeTab, setActiveTab] = useState<"GENERAL" | "CHICA">("GENERAL");
  const [filters, setFilters] = useState({});
  const [isAddingFactura, setIsAddingFactura] = useState(false);
  const resetFiltersRef = useRef<(() => void) | null>(null);
  const queryClient = useQueryClient(); // Movido aquí para que sea accesible correctamente

  const [tipoCaja, setTipoCaja] = useState<string | null>(null);

  const selectedPharmacy = usePharmacyStore((s) => s.selectedPharmacy);

  const date = new Date();
  const periodoActual = `${date.getFullYear()}_${String(date.getMonth() + 1).padStart(2, "0")}`;

  const { data, isLoading, refetch } = useApiQuery<ReporteFinanciero>(
    ["reporte-mensual", selectedPharmacy?.id, periodoActual],
    `/admin/reportes/${selectedPharmacy?.id}_${periodoActual}`,
    { enabled: !!selectedPharmacy?.id },
  );

  const [notification, setNotification] = useState<{
    show: boolean;
    type: "success" | "error";
    title: string;
    message: string;
  }>({
    show: false,
    type: "success",
    title: "",
    message: "",
  });

  const { mutate: createReport, isPending: isCreating } = useApiMutation(
    "post",
    "",
  );

  const handleCreateReport = () => {
    if (!selectedPharmacy) {
      alert("Por favor, seleccione una farmacia primero");
      return;
    }

    const now = new Date();
    const isoDate = new Date(
      now.getFullYear(),
      now.getMonth(),
      1,
    ).toISOString();

    const payload = {
      id_farmacia: selectedPharmacy.id,
      nombre_empresa: selectedPharmacy.name,
      periodo: isoDate,
    };

    // // console.log(">>> ENVIANDO PAYLOAD:", payload);

    createReport(
      {
        url: "/admin/reportes",
        body: payload,
      },
      {
        onSuccess: (response) => {
          // // console.log(">>> RESPUESTA API EXITOSA:", response);
          setNotification({
            show: true,
            type: "success",
            title: "Mes Abierto",
            message:
              "El reporte financiero mensual se ha creado correctamente.",
          });
          queryClient.invalidateQueries({ queryKey: ["reporte-mensual"] });
        },
        onError: (err: any) => {
          console.error(
            ">>> ERROR EN LA PETICIÓN:",
            err.response?.data || err.message,
          );
          setNotification({
            show: true,
            type: "error",
            title: "Error de Apertura",
            message:
              err.response?.data?.message || "No se pudo crear el reporte.",
          });
        },
      },
    );
  };

  const currentData = useMemo(() => {
    if (!data?.activos) return [];
    return activeTab === "GENERAL"
      ? data.activos.caja_general?.facturas || []
      : data.activos.caja_chica?.registros || [];
  }, [data, activeTab]);

  const totals = useMemo(() => {
    const registros = currentData;
    const sum = registros.reduce((acc: number, curr: any) => {
      const val = activeTab === "GENERAL" ? curr.monto_total : curr.monto;
      return acc + (Number(val) || 0);
    }, 0);

    return { numRegistros: registros.length, montoTotal: sum };
  }, [currentData, activeTab]);

  const handleReset = () => {
    setTipoCaja(null);
    resetFiltersRef.current?.();
  };

  return (
    <DashboardLayout>
      <div className="p-8 animate-in fade-in duration-500">
        <PageHeader
          title="Control de Cajas"
          pharmacyName={selectedPharmacy?.name}
        >
          <div className="flex gap-3">
            {/* <button
              onClick={handleCreateReport}
              disabled={!selectedPharmacy || isCreating}
              className="bg-white text-blue-600 border-2 border-blue-100 hover:bg-blue-50 rounded-2xl px-6 py-4 font-bold text-sm flex items-center gap-2 transition-all active:scale-95 disabled:opacity-50"
            >
              <RiFolderOpenLine size={20} />
              {isCreating ? "Abriendo..." : "Abrir Mes Contable"}
            </button> */}
            <button
              onClick={() => setIsAddingFactura(true)}
              disabled={!selectedPharmacy}
              className="group bg-[#0061FF] text-white hover:bg-blue-700 rounded-2xl px-10 py-4 font-bold text-sm flex items-center gap-3 shadow-lg active:scale-95 transition-all disabled:opacity-50"
            >
              <RiAddLine
                className="group-hover:rotate-90 transition-transform duration-300"
                size={20}
              />
              Registrar Factura
            </button>
          </div>
        </PageHeader>

        {/* SUMMARY CARDS */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm flex items-center gap-5">
            <div className="p-4 bg-blue-50 text-blue-600 rounded-2xl">
              <HiOutlineDocumentText size={28} />
            </div>
            <div>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                Registros
              </p>
              <h3 className="text-2xl font-black text-slate-800">
                {totals.numRegistros}
              </h3>
            </div>
          </div>
          <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm flex items-center gap-5 md:col-span-2 relative overflow-hidden group">
            <div className="p-4 bg-emerald-50 text-emerald-600 rounded-2xl z-10">
              <HiOutlineCash size={28} />
            </div>
            <div className="z-10">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                Monto Total Acumulado
              </p>
              <h3 className="text-3xl font-black text-slate-800">
                <span className="text-emerald-500 mr-1">$</span>
                {totals.montoTotal.toLocaleString("es-VE", {
                  minimumFractionDigits: 2,
                })}
              </h3>
            </div>
            <div className="absolute -right-10 -bottom-10 text-slate-50 opacity-50 group-hover:scale-110 transition-transform duration-700">
              <HiOutlineCash size={180} />
            </div>
          </div>
        </div>

        {/* TABS SWITCHER */}
        <div className="relative flex w-full bg-slate-100 rounded-2xl p-1.5 mb-8 border border-slate-200/50">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "relative z-10 flex-1 py-3 text-sm font-black uppercase tracking-wider transition-all duration-300",
                activeTab === tab.id
                  ? "text-white"
                  : "text-slate-500 hover:text-slate-700",
              )}
            >
              <span className="relative z-20">{tab.label}</span>
              {activeTab === tab.id && (
                <motion.div
                  layoutId="active-pill-caja"
                  className="absolute inset-0 bg-[#4f86f7] rounded-xl shadow-lg z-10"
                  transition={{ type: "spring", stiffness: 380, damping: 30 }}
                />
              )}
            </button>
          ))}
        </div>

        {/* TABLE SECTION */}
        <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden">
          <DataTable
            data={currentData}
            loading={isLoading}
            // AQUÍ LA CORRECCIÓN DEL ERROR DE TIPO: Casteo a any[] para evitar el choque de esquemas
            columns={
              (activeTab === "GENERAL" ? columns : columnsChica) as any[]
            }
            emptyTitle={`Caja ${activeTab === "GENERAL" ? "General" : "Chica"} vacía`}
            emptyDescription="No hay movimientos registrados en este periodo."
            renderFooter={() => (
              <div className="bg-[#5D7CFF] text-white px-12 py-5 flex justify-between items-center">
                <span className="text-[11px] font-black uppercase tracking-widest">
                  TOTAL {activeTab === "GENERAL" ? "GENERAL" : "CHICA"}
                </span>
                <span className="text-lg font-black">
                  $
                  {totals.montoTotal.toLocaleString(undefined, {
                    minimumFractionDigits: 2,
                  })}{" "}
                  USD
                </span>
              </div>
            )}
          />
        </div>

        <RegistrarFacturaModal
          isOpen={isAddingFactura}
          onClose={() => setIsAddingFactura(false)}
          tipoCaja={activeTab}
        />

        <NotificationDialog
          isOpen={notification.show}
          type={notification.type}
          title={notification.title}
          message={notification.message}
          onClose={() => setNotification({ ...notification, show: false })}
        />
      </div>
    </DashboardLayout>
  );
}
