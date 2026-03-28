"use client";

import { useState, useMemo, useEffect } from "react";
import DashboardLayout from "@/components/ui/layout";
import { DataTable } from "@/components/shared/dataTable/dataTable";
import { RiEdit2Line, RiDownloadLine, RiAddLine } from "react-icons/ri";
import { useNegocioStore } from "@/store/useNegocioStore";
import { useAccountant } from "@/features/contable/hooks/useAccountant";
import { PageHeader } from "@/components/shared/layout/PageHeader";
import RegistrarCuentaPorPagarModal from "@/features/contable/activos/components/cuentas-por-pagar/RegistrarCuentaPorPagar";
import { AbonoModal } from "@/features/contable/shared/components/AbonoModal";
import { useContablePermissions } from "@/features/contable/hooks/useContablePermissions";
import { RiMoneyDollarCircleLine } from "react-icons/ri";
import { HiOutlineClock, HiCheckCircle } from "react-icons/hi";
import { CgSpinnerTwo } from "react-icons/cg";
import { NotificationDialog } from "@/components/shared/modals/NotificationDialog";

export default function CuentasPage() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<any>(null);
  const [activeTab, setActiveTab] = useState<"pendientes" | "pagados">(
    "pendientes",
  );
  const [isSwitching, setIsSwitching] = useState(false);
  const [notification, setNotification] = useState<any>({ show: false });

  const { isReadOnly } = useContablePermissions();
  const selectedNegocio = useNegocioStore((s) => s.selectedNegocio);

  const date = new Date();
  const periodo = `${date.getFullYear()}_${String(date.getMonth() + 1).padStart(2, "0")}`;

  const cleanId = selectedNegocio?.id?.split(":")[1] || selectedNegocio?.id;
  const id_doc = cleanId ? `${cleanId}_${periodo}` : "";

  // Efecto de transición para tabs
  useEffect(() => {
    setIsSwitching(true);
    const timer = setTimeout(() => setIsSwitching(false), 300);
    return () => clearTimeout(timer);
  }, [activeTab]);

  // 2. New Unified Hook
  const { useMovements, useAbonar } = useAccountant(id_doc);
  const { mutate: abonar, isPending: isAbonando } = useAbonar();

  const { data: movements = [], isLoading } = useMovements(
    "Activo",
    "Cuentas por Cobrar",
  );

  // 3. Selectores de datos filtrando por concepto y estado
  const pendientesCount = (movements || []).filter(
    (m) => m.estado === "Pendiente" || !m.estado,
  ).length;
  const pagadosCount = (movements || []).filter(
    (m) => m.estado === "Pagado",
  ).length;

  const currentMovements = useMemo(() => {
    return (movements || []).filter((m) => {
      const isPendiente = m.estado === "Pendiente" || !m.estado;
      return activeTab === "pendientes" ? isPendiente : m.estado === "Pagado";
    });
  }, [movements, activeTab]);

  const cuentasClientes = useMemo(() => {
    return currentMovements
      .filter((m) => m.concepto.startsWith("Clientes"))
      .map((m) => ({
        ...m,
        estado: m.estado || "Pendiente",
        nombre: m.concepto.split(" - ")[1] || m.concepto,
      }));
  }, [currentMovements]);

  const cuentasEmpleados = useMemo(() => {
    return currentMovements
      .filter((m) => m.concepto.startsWith("Empleados"))
      .map((m) => ({
        ...m,
        estado: m.estado || "Pendiente",
        nombre: m.concepto.split(" - ")[1] || m.concepto,
      }));
  }, [currentMovements]);

  // Helper para calcular totales
  const calcTotal = (items: any[]) =>
    items
      .reduce((acc, curr) => acc + (Number(curr.monto) || 0), 0)
      .toLocaleString(undefined, { minimumFractionDigits: 2 });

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
          setNotification({
            show: true,
            type: "success",
            title: "Abono Exitoso",
            message: "El pago se ha registrado correctamente.",
          });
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

  return (
    <DashboardLayout>
      <div className="p-8 md:p-12 animate-in fade-in duration-500">
        <PageHeader
          title="Cuentas por Cobrar"
          negocioName={selectedNegocio?.name}
        >
          <button
            onClick={() => setIsModalOpen(true)}
            className="bg-[#0061FF] hover:bg-blue-700 text-white rounded-2xl px-10 py-4 font-bold flex items-center gap-3 shadow-xl active:scale-95 transition-all"
          >
            <RiAddLine
              className="group-hover:rotate-90 transition-transform duration-300"
              size={22}
            />
            Agregar Cuenta
          </button>
        </PageHeader>

        {/* NAVEGACIÓN DE TABS */}
        <div className="flex items-center justify-between mb-6 border-b border-gray-100 mt-6 max-w-5xl">
          <div className="flex gap-2 overflow-x-auto scrollbar-hide whitespace-nowrap -mb-px">
            <button
              onClick={() => setActiveTab("pendientes")}
              className={`pb-4 px-6 text-sm font-bold transition-all flex items-center gap-2 flex-shrink-0 ${
                activeTab === "pendientes"
                  ? "text-blue-600 border-b-4 border-blue-600"
                  : "text-gray-400 hover:text-gray-600"
              }`}
            >
              <HiOutlineClock size={20} /> Por Cobrar
              <span className="ml-1 px-2 py-0.5 bg-blue-50 text-[10px] rounded-md">
                {pendientesCount}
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
              <HiCheckCircle size={20} /> Cobradas
              <span className="ml-1 px-2 py-0.5 bg-gray-50 text-[10px] rounded-md">
                {pagadosCount}
              </span>
            </button>
          </div>
          {(isSwitching || isLoading) && (
            <div className="pb-4 pr-4 flex-shrink-0">
              <CgSpinnerTwo className="animate-spin text-blue-600" size={24} />
            </div>
          )}
        </div>

        {isLoading ? (
          <div className="animate-pulse space-y-8">
            <div className="h-40 bg-gray-100 rounded-2xl" />
            <div className="h-40 bg-gray-100 rounded-2xl" />
          </div>
        ) : (
          <div
            className={`flex flex-col gap-12 max-w-5xl ${isSwitching ? "opacity-30" : "opacity-100"} transition-opacity duration-300`}
          >
            <AccountsTable
              title="Por Clientes"
              data={cuentasClientes}
              total={`${calcTotal(cuentasClientes)} USD`}
              onManageItem={setSelectedItem}
              isReadOnly={isReadOnly}
            />
            <AccountsTable
              title="Por Empleados"
              data={cuentasEmpleados}
              total={`${calcTotal(cuentasEmpleados)} USD`}
              onManageItem={setSelectedItem}
              isReadOnly={isReadOnly}
            />
          </div>
        )}
      </div>

      <RegistrarCuentaPorPagarModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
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

function AccountsTable({
  title,
  data,
  total,
  onManageItem,
  isReadOnly,
}: {
  title: string;
  data: any[];
  total: string;
  onManageItem?: (item: any) => void;
  isReadOnly?: boolean;
}) {
  const columns = [
    {
      header: "NOMBRE DEL DEUDOR",
      key: "nombre",
      align: "left" as const,
      headerClassName:
        "text-left px-10 text-[10px] font-black text-white uppercase tracking-widest w-[50%]",
      className: "text-left px-10 py-6 w-[50%]",
      render: (item: any) => (
        <span className="font-bold text-gray-800 text-xs uppercase">
          {item.nombre}
        </span>
      ),
    },
    {
      header: "MONTO PENDIENTE",
      key: "monto",
      align: "center" as const,
      headerClassName:
        "text-center px-6 text-[10px] font-black text-white uppercase tracking-widest w-[30%]",
      className: "text-center px-6 py-6 w-[30%]",
      render: (item: any) => (
        <span className="font-black text-gray-800 text-sm tabular-nums">
          ${" "}
          {Number(item.monto).toLocaleString(undefined, {
            minimumFractionDigits: 2,
          })}
        </span>
      ),
    },
    {
      header: "ACCIÓN",
      key: "accion",
      align: "right" as const,
      headerClassName:
        "text-right px-10 text-[10px] font-black text-white uppercase tracking-widest w-[20%]",
      className: "text-right px-10 py-6 w-[20%]",
      render: (item: any) => (
        <div className="flex justify-end gap-2">
          {item.estado === "Pagado" ? (
            <div className="flex items-center gap-1.5 px-4 py-2 bg-green-50 text-green-600 rounded-xl text-[10px] font-black border border-green-100 uppercase">
              <HiCheckCircle size={14} /> Liquidada
            </div>
          ) : (
            <>
              {!isReadOnly && (
                <button
                  onClick={() => onManageItem?.(item)}
                  title="Gestionar Abono"
                  className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white hover:bg-blue-700 rounded-xl transition-all active:scale-95 text-[10px] font-black shadow-lg shadow-blue-200 uppercase"
                >
                  <RiMoneyDollarCircleLine size={16} /> Gestionar
                </button>
              )}
              <button className="p-2 text-blue-600 hover:bg-blue-50 rounded-xl transition-all active:scale-95 cursor-not-allowed opacity-50">
                <RiEdit2Line size={20} />
              </button>
            </>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      <h3 className="text-sm font-black text-gray-400 uppercase tracking-[0.2em] ml-4">
        {title}
      </h3>
      <div className="bg-white rounded-[2.5rem] shadow-2xl shadow-blue-900/5 border border-gray-100 overflow-hidden">
        <DataTable
          data={data}
          columns={columns}
          emptyTitle="No hay registros"
          emptyDescription={`No se encontraron cuentas por cobrar ${title.toLowerCase()}.`}
          renderFooter={() => (
            <div className="bg-[#0061FF] text-white px-12 py-8 flex justify-between items-center">
              <span className="text-sm font-black uppercase tracking-widest">
                TOTAL {title.toUpperCase()}
              </span>
              <span className="text-3xl font-black">$ {total}</span>
            </div>
          )}
        />
      </div>
    </div>
  );
}
