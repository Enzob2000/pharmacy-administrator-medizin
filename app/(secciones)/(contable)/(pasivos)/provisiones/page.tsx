"use client";

import { useState, useMemo, useEffect } from "react";
import DashboardLayout from "@/components/ui/layout/layout";
import { DataTable } from "@/components/shared/dataTable/dataTable";
import RegistrarProvisionModal from "@/features/contable/pasivos/components/provisiones/CrearProvisionModal";
import { AbonoModal } from "@/features/contable/shared/components/AbonoModal";
import { useContablePermissions } from "@/features/contable/hooks/useContablePermissions";
import { usePharmacyStore } from "@/store/usePharmaciesStore";
import { useApiQuery } from "@/hooks/useApi";
import { useQueryClient } from "@tanstack/react-query";
import {
  HiOutlineBriefcase,
  HiOutlineSun,
  HiOutlineShieldCheck,
  HiX,
} from "react-icons/hi";
import { CgSpinnerTwo } from "react-icons/cg";
import {
  ReporteFinanciero,
  ItemFinanciero,
} from "@/features/contable/types/activos.constans";

import { PageHeader } from "@/components/shared/layout/PageHeader";
import { RiAddLine, RiMoneyDollarCircleLine } from "react-icons/ri";

import { useAccountant } from "@/features/contable/hooks/useAccountant";

export default function ProvisionesPage() {
  const [selectedItem, setSelectedItem] = useState<any>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [activeTab, setActiveTab] = useState<
    "utilidad" | "vacaciones" | "indemnizacion"
  >("utilidad");
  const [isSwitching, setIsSwitching] = useState(false);

  const { isReadOnly } = useContablePermissions();
  const queryClient = useQueryClient();

  const selectedPharmacy = usePharmacyStore((s) => s.selectedPharmacy);

  const date = new Date();
  const periodoActual = `${date.getFullYear()}_${String(date.getMonth() + 1).padStart(2, "0")}`;

  const cleanId = selectedPharmacy?.id?.split(":")[1] || selectedPharmacy?.id;
  const id_doc = cleanId ? `${cleanId}_${periodoActual}` : "";

  // 2. New Unified Hook
  const { useMovements, useAbonar } = useAccountant(id_doc);

  const { data: movements = [], isLoading } = useMovements(
    "Pasivo",
    "Provisiones",
  );

  const { mutate: abonar, isPending: isAbonando } = useAbonar();

  // Mapeo y filtrado de datos
  const movementsMapped = useMemo(() => {
    return (movements || []).map((m: any) => ({
      ...m,
      id: m.id?.key?.String || m.fecha_registro,
      nombre: m.concepto,
      monto: m.monto,
      tipo: m.detalles_factura?.rif, // Aquí guardamos el tipo (provision-utilidad, etc)
    }));
  }, [movements]);

  const utilidadesData = useMemo(
    () => movementsMapped.filter((m) => m.tipo === "provision-utilidad"),
    [movementsMapped],
  );
  const vacacionesData = useMemo(
    () => movementsMapped.filter((m) => m.tipo === "provision-vacaciones"),
    [movementsMapped],
  );
  const indemnizacionData = useMemo(
    () => movementsMapped.filter((m) => m.tipo === "provision-indemnizacion"),
    [movementsMapped],
  );

  const currentData = useMemo(() => {
    if (activeTab === "utilidad") return utilidadesData;
    if (activeTab === "vacaciones") return vacacionesData;
    return indemnizacionData;
  }, [activeTab, utilidadesData, vacacionesData, indemnizacionData]);

  const total = useMemo(
    () =>
      currentData.reduce(
        (sum: number, item: any) => sum + (Number(item.monto) || 0),
        0,
      ),
    [currentData],
  );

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

  const columns = [
    {
      header: "COLABORADOR",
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
      header: "MONTO PROVISIONADO",
      key: "monto",
      align: "right" as const,
      headerClassName:
        "text-right px-10 text-[10px] font-black text-white uppercase tracking-widest w-[40%]",
      className: "text-right px-10 py-6 w-[40%]",
      render: (item: any) => (
        <div className="font-bold text-gray-800 text-sm">
          ${" "}
          {(Number(item.monto) || 0).toLocaleString(undefined, {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          })}
        </div>
      ),
    },
    {
      header: "",
      key: "actions",
      align: "right" as const,
      headerClassName: "w-[10%]",
      className: "w-[10%]",
      render: (item: any) => (
        <div className="flex justify-end">
          {!isReadOnly && (
            <button
              onClick={() => setSelectedItem(item)}
              className="p-2 rounded-full hover:bg-gray-100 transition-colors"
              title="Abonar a provisión"
            >
              <RiMoneyDollarCircleLine size={20} className="text-blue-600" />
            </button>
          )}
        </div>
      ),
    },
  ];

  const renderFooter = () => (
    <div className="flex justify-between items-center px-12 py-8 bg-[#0061FF] text-white">
      <div className="flex flex-col">
        <span className="text-[10px] font-black uppercase opacity-70 tracking-tighter">
          Total {activeTab}
        </span>
        <span className="text-xs font-bold uppercase">
          Provisiones acumuladas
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
        <PageHeader title="Provisiones" pharmacyName={selectedPharmacy?.name}>
          <button
            onClick={() => setIsAdding(true)}
            disabled={!selectedPharmacy || isReadOnly}
            className="group bg-[#0061FF] text-white hover:bg-blue-700 rounded-2xl px-10 py-4 font-bold text-sm flex items-center gap-3 shadow-lg hover:shadow-blue-200 transition-all active:scale-95 disabled:opacity-50"
          >
            <RiAddLine
              className="group-hover:rotate-90 transition-transform duration-300"
              size={20}
            />
            Registrar
          </button>
        </PageHeader>

        {/* NAVEGACIÓN DE TABS */}
        <div className="flex items-center justify-between mb-6 border-b border-gray-100">
          <div className="flex gap-2 overflow-x-auto scrollbar-hide whitespace-nowrap -mb-px">
            <button
              onClick={() => setActiveTab("utilidad")}
              className={`pb-4 px-6 text-sm font-bold transition-all flex items-center gap-2 flex-shrink-0 ${activeTab === "utilidad" ? "text-blue-600 border-b-4 border-blue-600" : "text-gray-400 hover:text-gray-600"}`}
            >
              <HiOutlineBriefcase size={20} /> Utilidades
              <span className="ml-1 px-2 py-0.5 bg-blue-50 text-[10px] rounded-md">
                {utilidadesData.length}
              </span>
            </button>
            <button
              onClick={() => setActiveTab("vacaciones")}
              className={`pb-4 px-6 text-sm font-bold transition-all flex items-center gap-2 flex-shrink-0 ${activeTab === "vacaciones" ? "text-blue-600 border-b-4 border-blue-600" : "text-gray-400 hover:text-gray-600"}`}
            >
              <HiOutlineSun size={20} /> Vacaciones
              <span className="ml-1 px-2 py-0.5 bg-gray-50 text-[10px] rounded-md">
                {vacacionesData.length}
              </span>
            </button>
            <button
              onClick={() => setActiveTab("indemnizacion")}
              className={`pb-4 px-6 text-sm font-bold transition-all flex items-center gap-2 flex-shrink-0 ${activeTab === "indemnizacion" ? "text-blue-600 border-b-4 border-blue-600" : "text-gray-400 hover:text-gray-600"}`}
            >
              <HiOutlineShieldCheck size={20} /> Indemnización
              <span className="ml-1 px-2 py-0.5 bg-gray-50 text-[10px] rounded-md">
                {indemnizacionData.length}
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
              renderFooter={renderFooter}
              emptyTitle={`Sin ${activeTab}`}
              emptyDescription="No se encontraron provisiones registradas."
            />
          </div>
        </div>
      </div>

      <RegistrarProvisionModal
        isOpen={isAdding}
        onClose={() => setIsAdding(false)}
        defaultTipo={
          activeTab === "utilidad"
            ? "provision-utilidad"
            : activeTab === "vacaciones"
              ? "provision-vacaciones"
              : "provision-indemnizacion"
        }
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
