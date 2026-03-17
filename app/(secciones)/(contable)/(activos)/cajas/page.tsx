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
import { HiOutlineCash, HiOutlineDocumentText } from "react-icons/hi";
import { RiHandCoinLine, RiAddLine } from "react-icons/ri";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { FilterButton } from "@/components/shared/buttons/FilterButton";
import { ActionButton } from "@/components/shared/buttons/ActionButton";
import { usePharmacyStore } from "@/store/usePharmaciesStore";
import { useApiQuery, useApiMutation } from "@/hooks/useApi";
import { ReporteFinanciero } from "@/features/contable/types/activos.constans";
import { PageHeader } from "@/components/shared/layout/PageHeader";
import { useAccountant } from "@/features/contable/hooks/useAccountant";
import { RiFolderOpenLine } from "react-icons/ri";
import { useQueryClient } from "@tanstack/react-query";
import { NotificationDialog } from "@/components/shared/modals/NotificationDialog";
import { usePermissions } from "@/hooks/usePermissions";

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
  const { isReadOnly } = usePermissions();
  const selectedPharmacy = usePharmacyStore((s) => s.selectedPharmacy);

  const date = new Date();
  const periodoActual = `${date.getFullYear()}_${String(date.getMonth() + 1).padStart(2, "0")}`;
  const cleanId = selectedPharmacy?.id?.split(":")[1] || selectedPharmacy?.id;
  const id_doc = cleanId ? `${cleanId}_${periodoActual}` : "";

  const { useMovements } = useAccountant(id_doc);

  const { data: generalMovements = [], isLoading: isLoadingGeneral } =
    useMovements("Activo", "Caja General");
  const { data: chicaMovements = [], isLoading: isLoadingChica } = useMovements(
    "Activo",
    "Caja Chica",
  );

  const isLoading = isLoadingGeneral || isLoadingChica;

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
          queryClient.invalidateQueries({ queryKey: ["accountant"] });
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
    return activeTab === "GENERAL" ? generalMovements : chicaMovements;
  }, [generalMovements, chicaMovements, activeTab]);

  const totals = useMemo(() => {
    const registros = currentData;
    const sum = registros.reduce((acc: number, curr: any) => {
      // Usamos monto que es el campo del esquema unificado de Accountant.md
      const val = curr.monto || curr.monto_total || 0;
      return acc + (Number(val) || 0);
    }, 0);

    return { numRegistros: registros.length, montoTotal: sum };
  }, [currentData]);

  const renderCajaDetail = (item: any) => {
    const isGeneral = activeTab === "GENERAL";
    const df = item.detalles_factura;
    const fmt = (val: any) =>
      Number(val || 0).toLocaleString(undefined, { minimumFractionDigits: 2 });

    return (
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 ring-1 ring-slate-100 rounded-[2.5rem] p-8 bg-white shadow-inner animate-in zoom-in-95 duration-300">
        {isGeneral ? (
          <>
            <div className="space-y-4 bg-slate-50/50 p-6 rounded-[2rem] border border-slate-100">
              <h4 className="text-[10px] font-black text-blue-600 uppercase tracking-widest border-b border-blue-100 pb-2 flex items-center gap-2">
                <div className="size-2 rounded-full bg-blue-500" />
                Datos del Documento
              </h4>
              <div className="grid grid-cols-1 gap-4">
                <DetailItem label="Nº Factura" value={df?.numero_factura} />
                <DetailItem
                  label="Fecha Emisión"
                  value={df?.fecha_factura?.split("T")[0]}
                />
                <DetailItem
                  label="Fecha Vencimiento"
                  value={df?.fecha_vencimiento?.split("T")[0]}
                />
              </div>
            </div>
            <div className="space-y-4 bg-indigo-50/30 p-6 rounded-[2rem] border border-indigo-100/50">
              <h4 className="text-[10px] font-black text-indigo-600 uppercase tracking-widest border-b border-indigo-100 pb-2 flex items-center gap-2">
                <div className="size-2 rounded-full bg-indigo-500" />
                Proveedor
              </h4>
              <div className="grid grid-cols-1 gap-4">
                <DetailItem
                  label="Empresa"
                  value={item.concepto || df?.nombre_empresa}
                />
                <DetailItem label="RIF" value={df?.rif} />
                <DetailItem label="Categoría" value={item.categoria} />
              </div>
            </div>
            <div className="space-y-4 bg-emerald-50/30 p-6 rounded-[2rem] border border-emerald-100/50">
              <h4 className="text-[10px] font-black text-emerald-600 uppercase tracking-widest border-b border-emerald-100 pb-2 flex items-center gap-2">
                <div className="size-2 rounded-full bg-emerald-500" />
                Detalle Económico
              </h4>
              <div className="grid grid-cols-2 gap-4">
                <DetailItem
                  label="Monto Exento"
                  value={`$ ${fmt(df?.monto_exento)}`}
                />
                <DetailItem
                  label="Base Imponible"
                  value={`$ ${fmt(df?.base_imponible)}`}
                />
                <DetailItem label="IVA" value={`$ ${fmt(df?.iva)}`} />
                <DetailItem
                  label="Descuento"
                  value={`$ ${fmt(df?.descuento)}`}
                />
                <div className="col-span-2 pt-4 border-t border-emerald-100">
                  <DetailItem
                    label="MONTO TOTAL DE LA OPERACIÓN"
                    value={`$ ${fmt(item.monto || item.monto_total)}`}
                    highlight
                  />
                </div>
              </div>
            </div>
          </>
        ) : (
          <>
            <div className="space-y-4 col-span-2 bg-slate-50/50 p-6 rounded-[2rem] border border-slate-100">
              <h4 className="text-[10px] font-black text-blue-600 uppercase tracking-widest border-b border-blue-100 pb-2 flex items-center gap-2">
                <div className="size-2 rounded-full bg-blue-500" />
                Información del Registro
              </h4>
              <div className="grid grid-cols-2 gap-6">
                <DetailItem
                  label="Fecha"
                  value={item.fecha_registro?.split("T")[0]}
                />
                <DetailItem
                  label="Nº Factura / Control"
                  value={df?.numero_factura}
                />
              </div>
            </div>
            <div className="space-y-4 bg-emerald-50/30 p-6 rounded-[2rem] border border-emerald-100/50">
              <h4 className="text-[10px] font-black text-emerald-600 uppercase tracking-widest border-b border-emerald-100 pb-2 flex items-center gap-2">
                <div className="size-2 rounded-full bg-emerald-500" />
                Monto Registrado
              </h4>
              <DetailItem
                label="Monto Total"
                value={`$ ${fmt(item.monto)}`}
                highlight
              />
            </div>
          </>
        )}
      </div>
    );
  };

  const DetailItem = ({ label, value, highlight = false }: any) => (
    <div>
      <p className="text-[9px] font-bold text-slate-400 uppercase tracking-tight mb-0.5">
        {label}
      </p>
      <p
        className={cn(
          "font-bold",
          highlight
            ? "text-slate-900 text-lg font-black"
            : "text-slate-700 text-sm",
        )}
      >
        {value || "---"}
      </p>
    </div>
  );

  const handleReset = () => {
    setTipoCaja(null);
    resetFiltersRef.current?.();
  };

  return (
    <DashboardLayout>
      <div className="p-8 animate-in fade-in duration-500">
        <PageHeader title="Cajas" pharmacyName={selectedPharmacy?.name}>
          <div className="flex gap-3">
            {/* <button
              onClick={handleCreateReport}
              disabled={!selectedPharmacy || isCreating}
              className="bg-white text-blue-600 border-2 border-blue-100 hover:bg-blue-50 rounded-2xl px-6 py-4 font-bold text-sm flex items-center gap-2 transition-all active:scale-95 disabled:opacity-50"
            >
              <RiFolderOpenLine size={20} />
              {isCreating ? "Abriendo..." : "Abrir Mes Contable"}
            </button> */}
            {!isReadOnly && (
              <button
                onClick={() => setIsAddingFactura(true)}
                disabled={!selectedPharmacy}
                className="bg-[#0061FF] text-white rounded-2xl px-10 py-4 font-bold flex items-center gap-3 shadow-xl active:scale-95 disabled:opacity-50"
              >
                <RiAddLine
                  className="group-hover:rotate-90 transition-transform duration-300"
                  size={22}
                />
                Registrar Movimiento
              </button>
            )}
          </div>
        </PageHeader>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <div className="bg-white p-8 rounded-[2rem] border border-emerald-100 shadow-xl shadow-emerald-500/5 group hover:border-emerald-300 transition-all duration-500 flex items-center justify-between">
            <div className="flex items-center gap-5">
              <div className="size-14 rounded-2xl bg-emerald-500 text-white flex items-center justify-center shadow-lg shadow-emerald-200 group-hover:scale-110 transition-transform">
                <RiHandCoinLine size={32} />
              </div>
              <div>
                <span className="text-[10px] font-black text-emerald-600 uppercase tracking-widest leading-none mb-1 block">
                  Monto Total Acumulado
                </span>
                <p className="text-4xl font-black text-gray-800 tabular-nums">
                  <span className="text-emerald-500 mr-2">$</span>
                  {totals.montoTotal.toLocaleString(undefined, {
                    minimumFractionDigits: 2,
                  })}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm flex items-center gap-5 group hover:border-blue-300 transition-all">
            <div className="size-14 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center group-hover:scale-110 transition-transform">
              <HiOutlineDocumentText size={32} />
            </div>
            <div>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1 block">
                Total Registros
              </p>
              <h3 className="text-4xl font-black text-slate-800">
                {totals.numRegistros}
              </h3>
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
            expandableRowRender={renderCajaDetail}
            // AQUÍ LA CORRECCIÓN DEL ERROR DE TIPO: Casteo a any[] para evitar el choque de esquemas
            columns={
              (activeTab === "GENERAL" ? columns : columnsChica) as any[]
            }
            emptyTitle={`Caja ${activeTab === "GENERAL" ? "General" : "Chica"} vacía`}
            emptyDescription="No hay movimientos registrados en este periodo."
            renderFooter={() => (
              <div className="bg-[#0061FF] text-white px-12 py-8 flex justify-between items-center">
                <span className="text-sm font-black uppercase tracking-widest">
                  TOTAL {activeTab === "GENERAL" ? "GENERAL" : "CHICA"}
                </span>
                <span className="text-3xl font-black">
                  $
                  {totals.montoTotal.toLocaleString(undefined, {
                    minimumFractionDigits: 2,
                  })}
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
