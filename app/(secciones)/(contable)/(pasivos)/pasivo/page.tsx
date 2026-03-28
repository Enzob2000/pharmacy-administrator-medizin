"use client";

import { useState, useMemo, useEffect } from "react";
import DashboardLayout from "@/components/ui/layout";
import { DataTable } from "@/components/shared/dataTable/dataTable";
import RegistrarPasivoModal from "@/features/contable/pasivos/components/pasivo/CrearPasivoModal";
import { useNegocioStore } from "@/store/useNegocioStore";
import { useApiQuery, useApiMutation } from "@/hooks/useApi";
import { useQueryClient } from "@tanstack/react-query";
import { HiCheck, HiOutlineClock, HiCheckCircle, HiX } from "react-icons/hi";
import { CgSpinnerTwo } from "react-icons/cg";
import { PageHeader } from "@/components/shared/layout/PageHeader";
import { RiAddLine, RiMoneyDollarCircleLine } from "react-icons/ri";
import { AbonoModal } from "@/features/contable/shared/components/AbonoModal";
import { usePermissions } from "@/hooks/usePermissions";
import { ReporteFinanciero } from "@/features/contable/types/activos.constans";
import { useAccountant } from "@/features/contable/hooks/useAccountant";

export default function PasivoPage() {
  const [activeTab, setActiveTab] = useState<"pendientes" | "pagados">(
    "pendientes",
  );
  const [selectedItem, setSelectedItem] = useState<any>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [isSwitching, setIsSwitching] = useState(false);

  const selectedNegocio = useNegocioStore((s) => s.selectedNegocio);
  const { isReadOnly } = usePermissions();
  const queryClient = useQueryClient();

  const date = new Date();
  const periodoActual = `${date.getFullYear()}_${String(date.getMonth() + 1).padStart(2, "0")}`;
  const cleanId = selectedNegocio?.id?.split(":")[1] || selectedNegocio?.id;
  const id_doc = cleanId ? `${cleanId}_${periodoActual}` : "";

  // --- NEW UNIFIED HOOK ---
  const { useMovements, useAbonar } = useAccountant(id_doc);

  const { data: movements = [], isLoading } = useMovements(
    "Pasivo",
    "Cuentas por pagar",
  );

  const { mutate: abonarCuenta, isPending: isAbonando } = useAbonar();

  const handleConfirmarAbono = (monto: number) => {
    if (!selectedItem || !id_doc) {
      alert("Faltan datos para procesar el abono");
      return;
    }

    // Aseguramos que el ID sea el string de SurrealDB
    const idMovimiento =
      typeof selectedItem.id === "object"
        ? `${selectedItem.id.tb}:${selectedItem.id.id.String || selectedItem.id.id}`
        : selectedItem.id;

    const url = `/admin/movimientos/${idMovimiento}/abono`;

    const payload = {
      abono: parseFloat(monto.toString()),
    };

    abonarCuenta(
      {
        url: url,
        body: payload,
      },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: ["accountant"] });
          setSelectedItem(null);
          console.log("Abono procesado con éxito");
        },
        onError: (err: any) => {
          console.error("Error al abonar:", err);
          alert(err.response?.data?.message || "Error al procesar el abono");
        },
      },
    );
  };

  const { pendientes, pagados } = useMemo(
    () => ({
      pendientes: movements.filter((m: any) => m.estado === "Pendiente"),
      pagados: movements.filter((m: any) => m.estado === "Pagado"),
    }),
    [movements],
  );

  const currentData = activeTab === "pendientes" ? pendientes : pagados;
  const totalMonto = useMemo(
    () =>
      currentData.reduce(
        (sum: number, item: any) => sum + (item.saldo_pendiente || 0),
        0,
      ),
    [currentData],
  );

  // --- COLUMNAS CON ALINEACIÓN Y ANCHO FIJO ---
  const columns = [
    {
      header: "NOMBRE DE LA EMPRESA",
      key: "concepto",
      align: "left" as const,
      headerClassName:
        "text-left px-10 text-[10px] font-black text-white uppercase tracking-widest w-[40%]",
      className: "text-left px-10 py-6 w-[40%]",
      render: (item: any) => (
        <span className="font-bold text-gray-800 text-xs uppercase">
          {item.concepto}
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

  return (
    <DashboardLayout>
      <div className="p-8 md:p-12 min-h-screen">
        <PageHeader
          title="Cuentas por Pagar"
          negocioName={selectedNegocio?.name}
        >
          <button
            onClick={() => setIsAdding(true)}
            className="bg-[#0061FF] hover:bg-blue-700 text-white rounded-2xl px-10 py-4 font-bold flex items-center gap-3 shadow-xl active:scale-95 transition-all"
          >
            <RiAddLine size={22} /> Nueva cuenta
          </button>
        </PageHeader>

        {/* TABS */}
        <div className="flex items-center gap-8 mt-10 mb-8 border-b border-gray-100">
          <TabButton
            active={activeTab === "pendientes"}
            onClick={() => setActiveTab("pendientes")}
            label="Pendientes"
            count={pendientes.length}
            icon={HiOutlineClock}
          />
          <TabButton
            active={activeTab === "pagados"}
            onClick={() => setActiveTab("pagados")}
            label="Pagados"
            count={pagados.length}
            icon={HiCheckCircle}
          />
        </div>

        <div className="bg-white rounded-[2.5rem] shadow-2xl shadow-blue-900/5 border border-gray-100 overflow-hidden">
          <DataTable
            data={currentData}
            columns={columns}
            loading={isLoading}
            renderFooter={() => (
              <div className="flex justify-between items-center px-12 py-8 bg-[#0061FF] text-white">
                <span className="text-sm font-black uppercase tracking-widest">
                  Total {activeTab}
                </span>
                <span className="text-3xl font-black">
                  $
                  {totalMonto.toLocaleString(undefined, {
                    minimumFractionDigits: 2,
                  })}
                </span>
              </div>
            )}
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

      <RegistrarPasivoModal
        isOpen={isAdding}
        onClose={() => setIsAdding(false)}
      />
    </DashboardLayout>
  );
}

function TabButton({ active, onClick, label, count, icon: Icon }: any) {
  return (
    <button
      onClick={onClick}
      className={`pb-4 px-2 text-sm font-black flex items-center gap-2 border-b-4 transition-all ${
        active
          ? "text-blue-600 border-blue-600"
          : "text-gray-400 border-transparent"
      }`}
    >
      <Icon size={20} />
      {label}
      <span
        className={`text-[10px] px-2 py-0.5 rounded-lg ${active ? "bg-blue-100" : "bg-gray-100"}`}
      >
        {count}
      </span>
    </button>
  );
}
