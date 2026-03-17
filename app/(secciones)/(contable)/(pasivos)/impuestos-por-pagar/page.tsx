"use client";

import { useState, useMemo, useEffect } from "react";
import DashboardLayout from "@/components/ui/layout/layout";
import { DataTable } from "@/components/shared/dataTable/dataTable";
import RegistrarImpuestoModal from "@/features/contable/pasivos/components/impuestos/CrearImpuestoModal";
import { usePharmacyStore } from "@/store/usePharmaciesStore";
import { useApiQuery } from "@/hooks/useApi";
import { HiOutlineDocumentText } from "react-icons/hi";
import { CgSpinnerTwo } from "react-icons/cg";
import { ReporteFinanciero } from "@/features/contable/types/activos.constans";

import { PageHeader } from "@/components/shared/layout/PageHeader";
import { RiAddLine, RiMoneyDollarCircleLine } from "react-icons/ri";
import { usePermissions } from "@/hooks/usePermissions";
import { useQueryClient } from "@tanstack/react-query";
import { AbonoModal } from "@/features/contable/shared/components/AbonoModal";

import { useAccountant } from "@/features/contable/hooks/useAccountant";

export default function ImpuestosPage() {
  const [isAdding, setIsAdding] = useState(false);
  const [selectedItem, setSelectedItem] = useState<any>(null);
  const { isReadOnly } = usePermissions();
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
    "Impuestos por Pagar",
  );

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
  const impuestosData = useMemo(() => {
    return (movements || []).map((m) => ({
      ...m,
      id: m.id?.key?.String || m.fecha_registro,
      nombre: m.concepto,
      monto: m.monto,
    }));
  }, [movements]);

  const total = useMemo(() => {
    if (!Array.isArray(impuestosData)) return 0;

    return impuestosData.reduce((sum: number, item: any) => {
      const monto = Number(item?.monto);
      return sum + (isNaN(monto) ? 0 : monto);
    }, 0);
  }, [impuestosData]);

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
      header: "MONTO A PAGAR",
      key: "monto",
      align: "right" as const,
      headerClassName:
        "text-right px-10 text-[10px] font-black text-white uppercase tracking-widest w-[40%]",
      className: "text-right px-10 py-6 w-[40%]",
      render: (item: any) => (
        <div className="flex items-center justify-end gap-3">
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
              title="Abonar"
              className="p-2 text-emerald-600 hover:bg-emerald-50 rounded-xl transition-all active:scale-95"
            >
              <RiMoneyDollarCircleLine size={20} />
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
            Nuevo Impuesto
          </button>
        </PageHeader>

        <div className="bg-white rounded-[2.5rem] shadow-2xl shadow-blue-900/5 border border-gray-100 overflow-hidden relative">
          <DataTable
            data={impuestosData as any}
            columns={columns}
            loading={isLoading}
            renderFooter={renderFooter}
            emptyTitle="Sin impuestos"
            emptyDescription="No se encontraron registros de impuestos por pagar."
          />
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
    </DashboardLayout>
  );
}
