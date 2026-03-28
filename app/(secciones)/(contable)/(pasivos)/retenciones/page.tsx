"use client";

import { useState, useMemo } from "react";
import DashboardLayout from "@/components/ui/layout";
import { DataTable } from "@/components/shared/dataTable/dataTable";
import RegistrarRetencionModal from "@/features/contable/pasivos/components/retenciones/CrearRetencionModal";
import { AbonoModal } from "@/features/contable/shared/components/AbonoModal";
import { useContablePermissions } from "@/features/contable/hooks/useContablePermissions";
import { useNegocioStore } from "@/store/useNegocioStore";
import { useQueryClient } from "@tanstack/react-query";
import { RiAddLine, RiMoneyDollarCircleLine } from "react-icons/ri";
import { useAccountant } from "@/features/contable/hooks/useAccountant";
import { PageHeader } from "@/components/shared/layout/PageHeader";

export default function RetencionesPage() {
  const [selectedItem, setSelectedItem] = useState<any>(null);
  const [isAdding, setIsAdding] = useState(false);

  const { isReadOnly } = useContablePermissions();
  const selectedNegocio = useNegocioStore((s) => s.selectedNegocio);
  const queryClient = useQueryClient();

  const date = new Date();
  const periodoActual = `${date.getFullYear()}_${String(date.getMonth() + 1).padStart(2, "0")}`;

  const cleanId = selectedNegocio?.id?.split(":")[1] || selectedNegocio?.id;
  const id_doc = cleanId ? `${cleanId}_${periodoActual}` : "";

  // 2. New Unified Hook
  const { useMovements, useAbonar } = useAccountant(id_doc);

  const { data: allMovements = [], isLoading } = useMovements("Pasivo");

  const movements = useMemo(() => {
    return allMovements.filter((m: any) => m.categoria === "Retenciones");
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

  // Mapeo de datos
  const retencionesData = useMemo(() => {
    return (movements || []).map((m) => ({
      ...m,
      id: m.id?.key?.String || m.fecha_registro,
      nombre: m.concepto,
      monto: m.monto,
    }));
  }, [movements]);

  const totalMonto = useMemo(
    () =>
      retencionesData.reduce(
        (sum: number, item: any) => sum + (Number(item.monto) || 0),
        0,
      ),
    [retencionesData],
  );

  const columns = [
    {
      header: "CONCEPTO DE RETENCIÓN",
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
        <div className="flex items-center justify-end gap-4">
          <div className="font-bold text-gray-800 text-sm">
            ${" "}
            {(Number(item.monto) || 0).toLocaleString(undefined, {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}
          </div>
          {/* {!isReadOnly && (
            <button
              onClick={() => setSelectedItem(item)}
              className="text-blue-500 hover:text-blue-700 transition-colors"
              title="Abonar"
            >
              <RiMoneyDollarCircleLine size={20} />
            </button>
          )} */}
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
        <span className="text-xs font-bold uppercase">Retenciones del mes</span>
      </div>
      <span className="text-2xl font-black">
        ${" "}
        {totalMonto.toLocaleString(undefined, {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        })}
      </span>
    </div>
  );

  return (
    <DashboardLayout>
      <div className="p-8 md:p-12 animate-in fade-in duration-500">
        <PageHeader title="Retenciones" negocioName={selectedNegocio?.name}>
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

        <div className="bg-white rounded-[2.5rem] shadow-2xl shadow-blue-900/5 border border-gray-100 overflow-hidden relative">
          <DataTable
            data={retencionesData}
            columns={columns}
            renderFooter={renderFooter}
            loading={isLoading}
            emptyTitle="Sin retenciones"
            emptyDescription="No se encontraron registros de retenciones para este periodo."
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

      <RegistrarRetencionModal
        isOpen={isAdding}
        onClose={() => setIsAdding(false)}
      />
    </DashboardLayout>
  );
}
