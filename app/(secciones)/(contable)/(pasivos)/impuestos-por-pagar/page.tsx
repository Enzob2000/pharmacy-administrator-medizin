"use client";

import { useState, useMemo, useEffect } from "react";
import DashboardLayout from "@/components/ui/layout";
import { DataTable } from "@/components/shared/dataTable/dataTable";
import RegistrarImpuestoModal from "@/features/contable/pasivos/components/impuestos/CrearImpuestoModal";
import { useNegocioStore } from "@/store/useNegocioStore";
import { useApiQuery } from "@/hooks/useApi";
import { HiOutlineDocumentText } from "react-icons/hi";
import { HiOutlineClock, HiCheckCircle } from "react-icons/hi";
import { CgSpinnerTwo } from "react-icons/cg";
import { ReporteFinanciero } from "@/features/contable/types/activos.constans";
import { NotificationDialog } from "@/components/shared/modals/NotificationDialog";

import { PageHeader } from "@/components/shared/layout/PageHeader";
import { RiAddLine, RiMoneyDollarCircleLine } from "react-icons/ri";
import { usePermissions } from "@/hooks/usePermissions";
import { useQueryClient } from "@tanstack/react-query";
import { AbonoModal } from "@/features/contable/shared/components/AbonoModal";

import { useAccountant } from "@/features/contable/hooks/useAccountant";

export default function ImpuestosPage() {
  const [isAdding, setIsAdding] = useState(false);
  const [selectedItem, setSelectedItem] = useState<any>(null);
  const [activeTab, setActiveTab] = useState<"pendientes" | "pagados">(
    "pendientes",
  );
  const [isSwitching, setIsSwitching] = useState(false);
  const [notification, setNotification] = useState<any>({ show: false });
  const { isReadOnly } = usePermissions();
  const queryClient = useQueryClient();
  const selectedNegocio = useNegocioStore((s) => s.selectedNegocio);

  // Efecto de transición para tabs
  useEffect(() => {
    setIsSwitching(true);
    const timer = setTimeout(() => setIsSwitching(false), 300);
    return () => clearTimeout(timer);
  }, [activeTab]);

  const date = new Date();
  const periodoActual = `${date.getFullYear()}_${String(date.getMonth() + 1).padStart(2, "0")}`;

  const cleanId = selectedNegocio?.id?.split(":")[1] || selectedNegocio?.id;
  const id_doc = cleanId ? `${cleanId}_${periodoActual}` : "";

  // 2. New Unified Hook
  const { useMovements, useAbonar } = useAccountant(id_doc);

  const { data: allMovements = [], isLoading } = useMovements("Pasivo");

  const movements = useMemo(() => {
    return allMovements.filter(
      (m: any) => m.categoria === "Impuestos por Pagar",
    );
  }, [allMovements]);

  const { mutate: abonar, isPending: isAbonando } = useAbonar();

  const handleConfirmarAbono = (monto: number) => {
    if (!selectedItem) return;

    const idMovimiento =
      typeof selectedItem.id === "object"
        ? `${selectedItem.id.tb}:${selectedItem.id.id.String || selectedItem.id.id}`
        : selectedItem.id;

    abonar(
      {
        url: `/admin/movimientos/${idMovimiento}/abono`,
        body: { abono: parseFloat(monto.toString()) },
      },
      {
        onSuccess: () => {
          setNotification({
            show: true,
            type: "success",
            title: "Abono Exitoso",
            message: "El pago del impuesto se registró correctamente.",
          });
          queryClient.invalidateQueries({ queryKey: ["accountant"] });
          setSelectedItem(null);
        },
        onError: (err: any) => {
          setNotification({
            show: true,
            type: "error",
            title: "Error de Servidor",
            message:
              err.response?.data?.message || "No se pudo procesar el pago.",
          });
        },
      },
    );
  };

  // Mapeo de datos
  const impuestosData = useMemo(() => {
    return (movements || []).map((m) => ({
      ...m,
      id: m.id,
      nombre: m.concepto,
      monto: m.monto,
      estado: m.estado || "Pendiente",
    }));
  }, [movements]);

  const pendientes = useMemo(
    () => impuestosData.filter((s: any) => s.estado === "Pendiente"),
    [impuestosData],
  );
  const pagados = useMemo(
    () => impuestosData.filter((s: any) => s.estado === "Pagado"),
    [impuestosData],
  );

  const currentData = activeTab === "pendientes" ? pendientes : pagados;

  const total = useMemo(() => {
    if (!Array.isArray(currentData)) return 0;

    return currentData.reduce((sum: number, item: any) => {
      const monto = Number(item?.monto);
      return sum + (isNaN(monto) ? 0 : monto);
    }, 0);
  }, [currentData]);

  const columns = [
    {
      header: "DESCRIPCIÓN",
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
      header: "ACCIÓN",
      key: "monto",
      align: "right" as const,
      headerClassName:
        "text-right px-10 text-[10px] font-black text-white uppercase tracking-widest w-[40%]",
      className: "text-right px-10 py-6 w-[40%]",
      render: (item: any) => (
        <div className="flex items-center justify-end gap-3">
          <div className="font-bold text-gray-800 text-sm mr-4">
            ${" "}
            {(Number(item.monto) || 0).toLocaleString(undefined, {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}
          </div>
          {item.estado === "Pagado" ? (
            <div className="flex items-center gap-1.5 px-4 py-2 bg-green-50 text-green-600 rounded-xl text-[10px] font-black border border-green-100 uppercase">
              <HiCheckCircle size={14} /> Liquidado
            </div>
          ) : (
            !isReadOnly && (
              <button
                onClick={() => setSelectedItem(item)}
                title="Abonar o Gestionar"
                className="flex items-center gap-2 px-6 py-2.5 bg-blue-600 text-white hover:bg-blue-700 rounded-xl transition-all active:scale-95 text-[10px] font-black shadow-lg shadow-blue-200 uppercase"
              >
                <RiMoneyDollarCircleLine size={16} /> Gestionar Abono
              </button>
            )
          )}
        </div>
      ),
    },
  ];

  const renderFooter = () => (
    <div className="flex justify-between items-center px-12 py-8 bg-[#0061FF] text-white">
      <div className="flex flex-col">
        <span className="text-[10px] font-black uppercase opacity-70 tracking-tighter">
          Total Acumulado
        </span>
        <span className="text-xs font-bold uppercase">Impuestos por pagar</span>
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
          title="Impuestos por Pagar"
          negocioName={selectedNegocio?.name}
        >
          <button
            onClick={() => setIsAdding(true)}
            className="group bg-[#0061FF] hover:bg-blue-700 text-white rounded-2xl px-10 py-4 font-bold text-sm flex items-center gap-3 shadow-lg hover:shadow-blue-200 transition-all active:scale-95"
          >
            <RiAddLine
              className="group-hover:rotate-90 transition-transform duration-300"
              size={20}
            />
            Nuevo Impuesto
          </button>
        </PageHeader>

        {/* NAVEGACIÓN DE TABS */}
        <div className="flex items-center justify-between mb-6 border-b border-gray-100 mt-6">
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

        <div className="bg-white rounded-[2.5rem] shadow-2xl shadow-blue-900/5 border border-gray-100 overflow-hidden relative">
          <div
            className={`${isSwitching ? "opacity-30" : "opacity-100"} transition-opacity duration-300`}
          >
            <DataTable
              data={currentData as any}
              columns={columns}
              loading={isLoading}
              renderFooter={renderFooter}
              emptyTitle={`Sin impuestos ${activeTab === "pendientes" ? "por pagar" : "pagados"}`}
              emptyDescription="No se encontraron registros."
            />
          </div>
        </div>
      </div>

      <RegistrarImpuestoModal
        isOpen={isAdding}
        onClose={() => setIsAdding(false)}
      />

      {selectedItem && (
        <AbonoModal
          item={selectedItem}
          isPending={isAbonando}
          onClose={() => setSelectedItem(null)}
          onConfirm={handleConfirmarAbono}
        />
      )}

      <NotificationDialog
        isOpen={notification.show}
        type={notification.type}
        title={notification.title}
        message={notification.message}
        onClose={() => setNotification({ ...notification, show: false })}
      />
    </DashboardLayout>
  );
}
