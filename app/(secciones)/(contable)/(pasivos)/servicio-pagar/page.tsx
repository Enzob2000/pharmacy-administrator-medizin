"use client";

import { useState, useMemo, useEffect } from "react";
import DashboardLayout from "@/components/ui/layout";
import { DataTable } from "@/components/shared/dataTable/dataTable";
import RegistrarServicioPagarModal from "@/features/contable/pasivos/components/servicioPagar/CrearServicioPagarModal";
import { useNegocioStore } from "@/store/useNegocioStore";
import { useQueryClient } from "@tanstack/react-query";
import { HiOutlineClock, HiCheckCircle, HiX, HiCheck } from "react-icons/hi";
import { CgSpinnerTwo } from "react-icons/cg";

import { useAccountant } from "@/features/contable/hooks/useAccountant";
import { PageHeader } from "@/components/shared/layout/PageHeader";
import { RiAddLine, RiMoneyDollarCircleLine } from "react-icons/ri";
import { AbonoModal } from "@/features/contable/shared/components/AbonoModal";
import { useContablePermissions } from "@/features/contable/hooks/useContablePermissions";

export default function ServicioPagarPage() {
  const [isRegistrarModalOpen, setIsRegistrarModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<"pendientes" | "pagados">(
    "pendientes",
  );
  const [selectedItem, setSelectedItem] = useState<any>(null);
  const { isReadOnly } = useContablePermissions();
  const [isSwitching, setIsSwitching] = useState(false);

  const selectedNegocio = useNegocioStore((s) => s.selectedNegocio);
  const queryClient = useQueryClient();

  // --- EFECTO DE TRANSICIÓN ---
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
      (m: any) =>
        m.categoria === "Servicio por Pagar" ||
        m.categoria === "Servicios por pagar",
    );
  }, [allMovements]);

  const { mutate: abonarCuenta, isPending: isAbonando } = useAbonar();

  const handleConfirmarAbono = (monto: number) => {
    if (!selectedItem || !id_doc) return;

    const idMovimiento =
      typeof selectedItem.id === "object"
        ? `${selectedItem.id.tb}:${selectedItem.id.id.String || selectedItem.id.id}`
        : selectedItem.id;

    const url = `/admin/movimientos/${idMovimiento}/abono`;

    abonarCuenta(
      {
        url: url,
        body: { abono: parseFloat(monto.toString()) },
      },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: ["accountant"] });
          setSelectedItem(null);
        },
        onError: (err: any) => {
          alert(err.response?.data?.message || "Error al procesar el abono");
        },
      },
    );
  };

  // Mapeo de datos
  const serviciosData = useMemo(() => {
    return (movements || []).map((m: any) => ({
      ...m,
      id: m.id,
      nombre: m.concepto,
      monto: m.monto,
    }));
  }, [movements]);

  // Filtrado por Tabs
  const pendientes = useMemo(
    () => serviciosData.filter((s: any) => s.estado === "Pendiente"),
    [serviciosData],
  );
  const pagados = useMemo(
    () => serviciosData.filter((s: any) => s.estado === "Pagado"),
    [serviciosData],
  );

  const currentData = activeTab === "pendientes" ? pendientes : pagados;
  const totalCosto = useMemo(
    () =>
      currentData.reduce(
        (sum: number, item: any) => sum + (item.saldo_pendiente || 0),
        0,
      ),
    [currentData],
  );

  const columns = [
    {
      header: "NOMBRE DEL SERVICIO",
      key: "nombre",
      align: "left" as const,
      headerClassName:
        "text-left px-10 text-[10px] font-black text-white uppercase tracking-widest w-[40%]",
      className: "text-left px-10 py-6 w-[40%]",
      render: (item: any) => (
        <span className="font-bold text-gray-800 text-xs uppercase">
          {item.nombre}
        </span>
      ),
    },
    {
      header: "SALDO PENDIENTE",
      key: "saldo_pendiente",
      align: "center" as const,
      headerClassName:
        "text-center px-4 text-[10px] font-black text-white uppercase tracking-widest w-[30%]",
      className: "text-center px-4 py-6 w-[30%]",
      render: (item: any) => (
        <div className="flex flex-col items-center justify-center">
          <span className="text-sm font-black text-gray-800 tabular-nums">
            ${" "}
            {(item.saldo_pendiente || 0).toLocaleString(undefined, {
              minimumFractionDigits: 2,
            })}
          </span>
          <span className="text-[9px] text-gray-400 font-bold uppercase tracking-tighter">
            TOTAL: $
            {item.monto?.toLocaleString(undefined, {
              minimumFractionDigits: 2,
            })}
          </span>
        </div>
      ),
    },
    {
      header: "ESTADO / ACCIÓN",
      key: "accion",
      align: "right" as const,
      headerClassName:
        "text-right px-10 text-[10px] font-black text-white uppercase tracking-widest w-[30%]",
      className: "text-right px-10 py-6 w-[30%]",
      render: (item: any) => (
        <div className="flex justify-end">
          {item.estado === "Pagado" ? (
            <div className="flex items-center gap-1.5 px-4 py-2 bg-green-50 text-green-600 rounded-xl text-[10px] font-black border border-green-100 uppercase">
              <HiCheckCircle size={14} /> Liquidado
            </div>
          ) : (
            <button
              onClick={() => setSelectedItem(item)}
              disabled={isReadOnly}
              className="flex items-center gap-2 px-6 py-2.5 bg-blue-600 text-white hover:bg-blue-700 rounded-xl transition-all active:scale-95 text-[10px] font-black shadow-lg shadow-blue-200 uppercase disabled:opacity-50"
            >
              <HiCheck size={14} /> Gestionar
            </button>
          )}
        </div>
      ),
    },
  ];

  const renderFooter = () => (
    <div className="flex justify-between items-center px-12 py-8 bg-[#0061FF] text-white">
      <span className="text-sm font-black uppercase tracking-widest">
        Total {activeTab}
      </span>
      <span className="text-3xl font-black">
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
          negocioName={selectedNegocio?.name}
        >
          <button
            onClick={() => setIsRegistrarModalOpen(true)}
            className="group bg-[#0061FF] hover:bg-blue-700 text-white rounded-2xl px-10 py-4 font-bold text-sm flex items-center gap-3 shadow-lg hover:shadow-blue-200 transition-all active:scale-95"
          >
            <RiAddLine
              className="group-hover:rotate-90 transition-transform duration-300"
              size={20}
            />
            Registrar Servicio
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

      {selectedItem && (
        <AbonoModal
          item={selectedItem}
          isPending={isAbonando}
          onClose={() => setSelectedItem(null)}
          onConfirm={handleConfirmarAbono}
        />
      )}

      <RegistrarServicioPagarModal
        isOpen={isRegistrarModalOpen}
        onClose={() => setIsRegistrarModalOpen(false)}
      />
    </DashboardLayout>
  );
}
