"use client";

import { useState, useMemo } from "react";
import DashboardLayout from "@/components/ui/layout/layout";
import { DataTable } from "@/components/shared/dataTable/dataTable";
import { RiEdit2Line, RiDownloadLine, RiAddLine } from "react-icons/ri";
import { usePharmacyStore } from "@/store/usePharmaciesStore";
import { useAccountant } from "@/features/contable/hooks/useAccountant";
import { PageHeader } from "@/components/shared/layout/PageHeader";
import RegistrarCuentaPorPagarModal from "@/features/contable/activos/components/cuentas-por-pagar/RegistrarCuentaPorPagar";
import { AbonoModal } from "@/features/contable/shared/components/AbonoModal";
import { useContablePermissions } from "@/features/contable/hooks/useContablePermissions";
import { RiMoneyDollarCircleLine } from "react-icons/ri";
import { NotificationDialog } from "@/components/shared/modals/NotificationDialog";

export default function CuentasPage() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<any>(null);
  const [notification, setNotification] = useState<any>({ show: false });

  const { isReadOnly } = useContablePermissions();
  const selectedPharmacy = usePharmacyStore((s) => s.selectedPharmacy);

  const date = new Date();
  const periodo = `${date.getFullYear()}_${String(date.getMonth() + 1).padStart(2, "0")}`;

  const cleanId = selectedPharmacy?.id?.split(":")[1] || selectedPharmacy?.id;
  const id_doc = cleanId ? `${cleanId}_${periodo}` : "";

  // 2. New Unified Hook
  const { useMovements, useAbonar } = useAccountant(id_doc);
  const { mutate: abonar, isPending: isAbonando } = useAbonar();

  const { data: movements = [], isLoading } = useMovements(
    "Activo",
    "Cuentas por Cobrar",
  );

  // 3. Selectores de datos filtrando por concepto
  const cuentasClientes = useMemo(() => {
    return (movements || [])
      .filter((m) => m.concepto.startsWith("Clientes"))
      .map((m) => ({
        ...m,
        nombre: m.concepto.split(" - ")[1] || m.concepto,
      }));
  }, [movements]);

  const cuentasEmpleados = useMemo(() => {
    return (movements || [])
      .filter((m) => m.concepto.startsWith("Empleados"))
      .map((m) => ({
        ...m,
        nombre: m.concepto.split(" - ")[1] || m.concepto,
      }));
  }, [movements]);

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
          pharmacyName={selectedPharmacy?.name}
        >
          <button
            onClick={() => setIsModalOpen(true)}
            disabled={!selectedPharmacy}
            className="bg-[#0061FF] text-white rounded-2xl px-10 py-4 font-bold flex items-center gap-3 shadow-xl active:scale-95"
          >
            <RiAddLine
              className="group-hover:rotate-90 transition-transform duration-300"
              size={22}
            />
            Agregar Cuenta
          </button>
        </PageHeader>

        {isLoading ? (
          <div className="animate-pulse space-y-8">
            <div className="h-40 bg-gray-100 rounded-2xl" />
            <div className="h-40 bg-gray-100 rounded-2xl" />
          </div>
        ) : (
          /* APLICADA SEPARACIÓN GAP-12 AQUÍ */
          <div className="flex flex-col gap-12 max-w-5xl">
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
            {/* <AccountsTable
              title="Otros"
              data={cuentasOtros}
              total={`${calcTotal(cuentasOtros)} USD`}
            /> */}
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
          {!isReadOnly && (
            <button
              onClick={() => onManageItem?.(item)}
              title="Gestionar Abono"
              className="p-2 text-emerald-600 hover:bg-emerald-50 rounded-xl transition-all active:scale-95"
            >
              <RiMoneyDollarCircleLine size={20} />
            </button>
          )}
          <button className="p-2 text-blue-600 hover:bg-blue-50 rounded-xl transition-all active:scale-95 cursor-not-allowed opacity-50">
            <RiEdit2Line size={20} />
          </button>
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
