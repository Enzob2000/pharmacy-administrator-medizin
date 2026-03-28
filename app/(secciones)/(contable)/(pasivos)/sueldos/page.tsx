"use client";

import { useState, useMemo, useEffect } from "react";
import DashboardLayout from "@/components/ui/layout";
import { DataTable } from "@/components/shared/dataTable/dataTable";
import RegistrarSueldoModal from "@/features/contable/pasivos/components/sueldos/CrearSueldoModal";
import { AbonoModal } from "@/features/contable/shared/components/AbonoModal";
import { useContablePermissions } from "@/features/contable/hooks/useContablePermissions";
import { useNegocioStore } from "@/store/useNegocioStore";
import { useQueryClient } from "@tanstack/react-query";
import { useApiQuery } from "@/hooks/useApi";
import { HiOutlineUserGroup, HiOutlineDocumentText } from "react-icons/hi";
import { CgSpinnerTwo } from "react-icons/cg";
import {
  RiAddLine,
  RiCheckLine,
  RiMoneyDollarCircleLine,
} from "react-icons/ri";
import { ReporteFinanciero } from "@/features/contable/types/activos.constans";
import { PageHeader } from "@/components/shared/layout/PageHeader";
import { cn } from "@/lib/utils";

import { useAccountant } from "@/features/contable/hooks/useAccountant";

export default function SueldosPage() {
  const [selectedItem, setSelectedItem] = useState<any>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [activeTab, setActiveTab] = useState<"sueldo" | "liquidacion">(
    "sueldo",
  );
  const [isSwitching, setIsSwitching] = useState(false);

  const { isReadOnly } = useContablePermissions();
  const queryClient = useQueryClient();

  const selectedNegocio = useNegocioStore((s) => s.selectedNegocio);

  const date = new Date();
  const periodoActual = `${date.getFullYear()}_${String(date.getMonth() + 1).padStart(2, "0")}`;

  const cleanId = selectedNegocio?.id?.split(":")[1] || selectedNegocio?.id;
  const id_doc = cleanId ? `${cleanId}_${periodoActual}` : "";

  // 2. New Unified Hook
  const { useMovements, useAbonar } = useAccountant(id_doc);

  const { data: allMovements = [], isLoading } = useMovements("Pasivo");

  const movements = useMemo(() => {
    return allMovements.filter((m: any) => m.categoria === "Sueldos");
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
        body: { abono: monto },
      },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: ["accountant"] });
          setSelectedItem(null);
        },
      },
    );
  };

  // Mapeo y filtrado de datos
  const movementsMapped = useMemo(() => {
    return (movements || []).map((m: any) => ({
      ...m,
      id: m.id?.key?.String || m.fecha_registro,
      nombre: m.concepto,
      monto: m.monto,
      tipo: m.detalles_factura?.rif, // Aquí guardamos el tipo (sueldo/liquidacion) en rif
    }));
  }, [movements]);

  const sueldosData = useMemo(
    () => movementsMapped.filter((m) => m.tipo === "sueldo"),
    [movementsMapped],
  );
  const liquidacionesData = useMemo(
    () => movementsMapped.filter((m) => m.tipo === "liquidacion"),
    [movementsMapped],
  );

  useEffect(() => {
    setIsSwitching(true);
    const timer = setTimeout(() => setIsSwitching(false), 300);
    return () => clearTimeout(timer);
  }, [activeTab]);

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
    {
      header: "BENEFICIARIO",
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
      header: "MONTO TOTAL",
      key: "monto",
      align: "right" as const,
      headerClassName:
        "text-right px-10 text-[10px] font-black text-white uppercase tracking-widest w-[40%]",
      className: "text-right px-10 py-6 w-[40%]",
      render: (item: any) => (
        <div className="flex justify-end items-center gap-2">
          <div className="font-bold text-gray-800 text-sm">
            ${" "}
            {(Number(item.monto) || 0).toLocaleString(undefined, {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}
          </div>
          {!isReadOnly && (
            <button
              onClick={() => setSelectedItem(item)}
              title="Gestionar Pago"
              className="p-2 text-emerald-600 hover:bg-emerald-50 rounded-xl transition-all active:scale-95"
            >
              <RiMoneyDollarCircleLine size={20} />
            </button>
          )}
          <button
            className={cn(
              "p-2 rounded-xl transition-all active:scale-95",
              item.estado === "Pagado" ? "text-emerald-500" : "text-slate-300",
            )}
          >
            <RiCheckLine size={22} />
          </button>
        </div>
      ),
    },
  ];

  return (
    <DashboardLayout>
      <div className="p-8 md:p-12 animate-in fade-in duration-500">
        <PageHeader
          title="Sueldos y Liquidaciones"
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
            Registrar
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

        <div className="bg-white rounded-[2.5rem] shadow-2xl shadow-blue-900/5 border border-gray-100 overflow-hidden relative">
          <div
            className={`${isSwitching ? "opacity-30" : "opacity-100"} transition-opacity duration-300`}
          >
            <DataTable
              data={currentData}
              columns={columns}
              loading={isLoading}
              renderFooter={() => (
                <div className="bg-[#0061FF] text-white px-12 py-8 flex justify-between items-center">
                  <div className="flex flex-col">
                    <span className="text-[10px] font-black uppercase opacity-70 tracking-tighter">
                      Total Acumulado
                    </span>
                    <span className="text-xs font-bold uppercase">
                      {activeTab === "sueldo" ? "Sueldos" : "Liquidaciones"} del
                      mes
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
              )}
            />
          </div>
        </div>
      </div>

      <RegistrarSueldoModal
        isOpen={isAdding}
        onClose={() => setIsAdding(false)}
        defaultTipo={activeTab}
      />

      {selectedItem && (
        <AbonoModal
          item={selectedItem}
          isPending={isAbonando}
          onClose={() => setSelectedItem(null)}
          onConfirm={handleConfirmarAbono}
        />
      )}
    </DashboardLayout>
  );
}
