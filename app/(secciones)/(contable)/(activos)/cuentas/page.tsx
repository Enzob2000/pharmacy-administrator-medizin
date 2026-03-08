"use client";

import { useState, useMemo } from "react";
import DashboardLayout from "@/components/ui/layout/layout";
import { RiEdit2Line, RiDownloadLine, RiAddLine } from "react-icons/ri";
import { usePharmacyStore } from "@/store/usePharmaciesStore";
import { useApiQuery } from "@/hooks/useApi";
import RegistrarCuentaPorPagarModal from "@/features/contable/activos/components/cuentas-por-pagar/RegistrarCuentaPorPagar";
import {
  ReporteFinanciero,
  ItemFinanciero,
} from "@/features/contable/types/activos.constans";
import { PageHeader } from "@/components/shared/layout/PageHeader";

export default function CuentasPage() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const selectedPharmacy = usePharmacyStore((s) => s.selectedPharmacy);

  // 1. Generar ID de documento (ID_YYYY_MM)
  const date = new Date();
  const periodo = `${date.getFullYear()}_${String(date.getMonth() + 1).padStart(2, "0")}`;
  const id_doc = selectedPharmacy?.id
    ? `${selectedPharmacy.id}_${periodo}`
    : null;

  // 2. Carga de datos real
  const { data, isLoading } = useApiQuery<ReporteFinanciero>(
    ["reporte-mensual", id_doc],
    `/admin/reportes/${id_doc}`,
    { enabled: !!id_doc },
  );

  // 3. Selectores de datos (Ajustado a tu JSON que usa .monto)
  const cuentasClientes = data?.activos?.cuentas_por_cobrar?.clientes || [];
  const cuentasEmpleados = data?.activos?.cuentas_por_cobrar?.empleados || [];
  const cuentasOtros = data?.activos?.cuentas_por_cobrar?.otros || [];

  // Helper para calcular totales usando .monto
  const calcTotal = (items: any[]) =>
    items
      .reduce((acc, curr) => acc + (Number(curr.monto) || 0), 0)
      .toLocaleString(undefined, { minimumFractionDigits: 2 });

  return (
    <DashboardLayout>
      <div className="p-8 md:p-12 animate-in fade-in duration-500">
        <PageHeader
          title="Gestión de Cuentas"
          pharmacyName={selectedPharmacy?.name}
        >
          <button
            onClick={() => setIsModalOpen(true)}
            disabled={!selectedPharmacy}
            className="group relative bg-[#0061FF] text-white hover:bg-blue-700 rounded-2xl px-10 py-4 font-bold text-sm flex items-center gap-3 shadow-lg hover:shadow-blue-200 transition-all active:scale-95 disabled:opacity-50"
          >
            <RiAddLine
              className="group-hover:rotate-90 transition-transform duration-300"
              size={20}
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
            />
            <AccountsTable
              title="Por Empleados"
              data={cuentasEmpleados}
              total={`${calcTotal(cuentasEmpleados)} USD`}
            />
            <AccountsTable
              title="Otros"
              data={cuentasOtros}
              total={`${calcTotal(cuentasOtros)} USD`}
            />
          </div>
        )}
      </div>

      <RegistrarCuentaPorPagarModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </DashboardLayout>
  );
}

function AccountsTable({
  title,
  data,
  total,
}: {
  title: string;
  data: any[];
  total: string;
}) {
  return (
    <div className="flex flex-col gap-4">
      <h3 className="text-xl font-bold text-gray-800 ml-2">{title}</h3>
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-[#0061FF]">
              <th className="py-4 px-8 text-[11px] font-black text-white uppercase tracking-widest">
                NOMBRE
              </th>
              <th className="py-4 px-8 text-[11px] font-black text-white uppercase tracking-widest text-center">
                MONTO
              </th>
              <th className="py-4 px-8 text-[11px] font-black text-white uppercase tracking-widest text-center">
                ACCIÓN
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {data.length === 0 ? (
              <tr>
                <td
                  colSpan={3}
                  className="py-10 text-center text-gray-400 text-sm italic"
                >
                  No hay registros en esta sección
                </td>
              </tr>
            ) : (
              data.map((item, idx) => (
                <tr key={idx} className="hover:bg-gray-50/50 transition-colors">
                  <td className="py-4 px-8 text-sm font-bold text-gray-700">
                    {item.nombre}
                  </td>
                  <td className="py-4 px-8 text-sm text-gray-600 text-center font-black">
                    ${" "}
                    {Number(item.monto).toLocaleString(undefined, {
                      minimumFractionDigits: 2,
                    })}
                  </td>
                  <td className="py-4 px-8 text-center flex justify-center gap-2">
                    <button className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
                      <RiEdit2Line size={18} />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
          <tfoot className="bg-[#5D7CFF] text-white">
            <tr>
              <td className="py-4 px-8 text-[11px] font-black uppercase tracking-widest text-left">
                TOTAL {title}
              </td>
              <td className="py-4 px-8 text-sm font-black text-center">
                {total}
              </td>
              <td className="py-4 px-8 text-[11px] font-black uppercase tracking-widest text-center">
                ACCIÓN
              </td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}
