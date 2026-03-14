"use client";

import { useState, useMemo, useEffect } from "react";
import DashboardLayout from "@/components/ui/layout/layout";
import { DataTable } from "@/components/shared/dataTable/dataTable";
import RegistrarPasivoModal from "@/features/contable/pasivos/components/pasivo/CrearPasivoModal";
import { usePharmacyStore } from "@/store/usePharmaciesStore";
import { useApiQuery, useApiMutation } from "@/hooks/useApi";
import { useQueryClient } from "@tanstack/react-query";
import { HiCheck, HiOutlineClock, HiCheckCircle, HiX } from "react-icons/hi";
import { CgSpinnerTwo } from "react-icons/cg";
import { PageHeader } from "@/components/shared/layout/PageHeader";
import { RiAddLine, RiMoneyDollarCircleLine } from "react-icons/ri";
import { ReporteFinanciero } from "@/features/contable/types/activos.constans";

// --- MODAL DE ABONO ---
const AbonoModal = ({ item, onClose, onConfirm, isPending }: any) => {
  const [monto, setMonto] = useState<number>(item?.saldo_pendiente || 0);
  const isOverLimit = monto > item?.saldo_pendiente;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-300">
      <div className="bg-white rounded-[2.5rem] shadow-2xl w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-200">
        <div className="p-8">
          <div className="flex justify-between items-start mb-6">
            <div className="p-3 bg-blue-50 text-blue-600 rounded-2xl">
              <RiMoneyDollarCircleLine size={32} />
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-full transition-colors"
            >
              <HiX className="text-gray-400" size={24} />
            </button>
          </div>

          <h3 className="text-2xl font-black text-gray-800 mb-1">
            Gestionar Pago
          </h3>
          <p className="text-xs font-bold text-blue-500 uppercase tracking-widest mb-6">
            {item?.nombre_empresa}
          </p>

          <div className="bg-gray-50 border border-gray-100 rounded-3xl p-6 mb-8">
            <span className="text-[10px] font-black uppercase text-gray-400">
              Saldo Pendiente
            </span>
            <div className="text-3xl font-black text-gray-800">
              $
              {item?.saldo_pendiente?.toLocaleString(undefined, {
                minimumFractionDigits: 2,
              })}
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-black uppercase text-gray-400 ml-1">
              Monto a abonar
            </label>
            <input
              type="number"
              autoFocus
              value={monto}
              onChange={(e) => setMonto(Number(e.target.value))}
              className={`w-full bg-gray-50 border-2 rounded-2xl px-6 py-4 text-xl font-bold outline-none transition-all ${
                isOverLimit
                  ? "border-red-200 text-red-600"
                  : "border-gray-100 focus:border-blue-500"
              }`}
            />
            {isOverLimit && (
              <p className="text-[10px] text-red-500 font-bold italic">
                El monto excede la deuda.
              </p>
            )}
          </div>
        </div>

        <div className="flex p-4 gap-3 bg-gray-50">
          <button
            onClick={onClose}
            className="flex-1 py-4 font-bold text-gray-500"
          >
            Cancelar
          </button>
          <button
            disabled={monto <= 0 || isOverLimit || isPending}
            onClick={() => onConfirm(monto)}
            className="flex-[2] py-4 bg-blue-600 text-white rounded-2xl font-black shadow-lg hover:bg-blue-700 disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {isPending ? (
              <CgSpinnerTwo className="animate-spin" size={20} />
            ) : (
              "Confirmar"
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default function PasivoPage() {
  const [activeTab, setActiveTab] = useState<"pendientes" | "pagados">(
    "pendientes",
  );
  const [selectedItem, setSelectedItem] = useState<any>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [isSwitching, setIsSwitching] = useState(false);

  const selectedPharmacy = usePharmacyStore((s) => s.selectedPharmacy);
  const queryClient = useQueryClient();

  const date = new Date();
  const periodoActual = `${date.getFullYear()}_${String(date.getMonth() + 1).padStart(2, "0")}`;
  const cleanId = selectedPharmacy?.id?.split(":")[1] || selectedPharmacy?.id;
  const id_doc = cleanId ? `${cleanId}_${periodoActual}` : null;

  const { data, isLoading } = useApiQuery<ReporteFinanciero>(
    ["reporte-mensual", selectedPharmacy?.id, periodoActual],
    `/admin/reportes/${id_doc}`,
    { enabled: !!id_doc },
  );

  const rawPasivos = data?.pasivos?.cuentas_por_pagar || [];
  const rawPagados = data?.pasivos?.cuentas_pagadas || [];

  // --- MUTATION CON MANEJO DE ESTADOS ---
  const { mutate: abonarCuenta, isPending: isAbonando } = useApiMutation(
    "post",
    "",
  );

  const handleConfirmarAbono = (monto: number) => {
    if (!selectedItem || !selectedPharmacy?.id || !id_doc) {
      alert("Faltan datos para procesar el abono");
      return;
    }

    const url = `/admin/reportes/${id_doc}/pasivos/cuentas-por-pagar/abono`;

    const payload = {
      nombre_empresa: selectedItem.nombre_empresa,
      abono: parseFloat(monto.toString()),
    };

    abonarCuenta(
      {
        url: url,
        body: payload,
      },
      {
        onSuccess: () => {
          // Refresca la tabla
          queryClient.invalidateQueries({ queryKey: ["reporte-mensual"] });
          // Cierra el modal de abono
          setSelectedItem(null);
          // Puedes añadir un log o notificación aquí
          console.log("Abono procesado con éxito");
        },
        onError: (err: any) => {
          console.error("Error al abonar:", err);
          alert(err.response?.data?.message);
        },
      },
    );
  };

  const { pendientes, pagados } = useMemo(
    () => ({
      pendientes: rawPasivos.filter((p: any) => !p.pagado),
      pagados: [...rawPasivos.filter((p: any) => p.pagado), ...rawPagados],
    }),
    [rawPasivos, rawPagados],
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
      key: "nombre_empresa",
      // 1. Alineación a la izquierda con padding
      headerClassName:
        "text-left px-10 text-[10px] font-black text-white uppercase tracking-widest w-[40%]",
      className: "text-left px-10 py-6 w-[40%]",
      render: (item: any) => (
        <span className="font-bold text-gray-800 text-xs uppercase">
          {item.nombre_empresa}
        </span>
      ),
    },
    {
      header: "SALDO PENDIENTE",
      key: "saldo_pendiente",
      // 2. Centramos tanto header como contenido
      headerClassName:
        "text-center px-4 text-[10px] font-black text-white uppercase tracking-widest w-[30%]",
      className: "text-center px-4 py-6 w-[30%]",
      render: (item: any) => (
        <div className="flex flex-col items-center justify-center">
          <span className="text-sm font-black text-gray-800 tabular-nums">
            ${" "}
            {item.saldo_pendiente?.toLocaleString(undefined, {
              minimumFractionDigits: 2,
            })}
          </span>
          <span className="text-[9px] text-gray-400 font-bold uppercase tracking-tighter">
            BASE: ${item.monto_base}
          </span>
        </div>
      ),
    },
    {
      header: "ESTADO / ACCIÓN",
      key: "accion",
      // 3. Alineación a la derecha para cerrar la tabla
      headerClassName:
        "text-right px-10 text-[10px] font-black text-white uppercase tracking-widest w-[30%]",
      className: "text-right px-10 py-6 w-[30%]",
      render: (item: any) => (
        <div className="flex justify-end">
          {item.pagado ? (
            <div className="flex items-center gap-1.5 px-4 py-2 bg-green-50 text-green-600 rounded-xl text-[10px] font-black border border-green-100 uppercase">
              <HiCheckCircle size={14} /> Liquidado
            </div>
          ) : (
            <button
              onClick={() => setSelectedItem(item)}
              className="flex items-center gap-2 px-6 py-2.5 bg-blue-600 text-white hover:bg-blue-700 rounded-xl transition-all active:scale-95 text-[10px] font-black shadow-lg shadow-blue-200 uppercase"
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
          pharmacyName={selectedPharmacy?.name}
        >
          <button
            onClick={() => setIsAdding(true)}
            className="bg-[#0061FF] text-white rounded-2xl px-10 py-4 font-bold flex items-center gap-3 shadow-xl active:scale-95"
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
