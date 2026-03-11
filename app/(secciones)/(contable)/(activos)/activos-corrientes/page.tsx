"use client";

import { useState, useMemo, useEffect } from "react";
import DashboardLayout from "@/components/ui/layout/layout";
import { DataTable } from "@/components/shared/dataTable/dataTable";
import RegistrarActivoCorrienteModal from "@/features/contable/activos/components/activos-corrientes/CrearActivoCorrienteModal";
import { PageHeader } from "@/components/shared/layout/PageHeader";
import { RiAddLine } from "react-icons/ri";
import { usePharmacyStore } from "@/store/usePharmaciesStore";
import { useApiQuery } from "@/hooks/useApi";
import { ReporteFinanciero } from "@/features/contable/types/activos.constans";

export default function ActivosCorrientesPage() {
  const [isAdding, setIsAdding] = useState(false);
  const selectedPharmacy = usePharmacyStore((s) => s.selectedPharmacy);

  const date = new Date();
  const periodoActual = `${date.getFullYear()}_${String(date.getMonth() + 1).padStart(2, "0")}`;
  const id_doc = selectedPharmacy?.id;

  const { data, isLoading } = useApiQuery<ReporteFinanciero>(
    ["reporte-mensual", id_doc, periodoActual],
    `/admin/reportes/${id_doc}_${periodoActual}`,
    { enabled: !!id_doc },
  );

  const { data: data2, isLoading: isLoading2 } = useApiQuery<any>(
    ["reporte-mensual", id_doc, periodoActual],
    `/admin/reportes/${id_doc}_${periodoActual}/pasivos/impuesto`,
    { enabled: !!id_doc },
  );

  console.log("DATOS", JSON.stringify(data2, null, 2));

  // 1. Prueba de IVA Débito
  const { data: resDebito, isLoading: loadingDebito } = useApiQuery<any>(
    ["test-iva-debito", id_doc, periodoActual],
    `/admin/reportes/${id_doc}_${periodoActual}/activos/iva-debito`,
    {
      method: "POST",
      // body: {
      //   base_imponible: 1000, // Monto de prueba
      //   iva_a_declarar: 160, // Monto de prueba
      // },
      enabled: !!id_doc,
    },
  );

  // 2. Prueba de IVA Crédito
  const { data: resCredito, isLoading: loadingCredito } = useApiQuery<any>(
    ["test-iva-credito", id_doc, periodoActual],
    `/admin/reportes/${id_doc}_${periodoActual}/activos/iva-credito`,
    {
      method: "POST",
      // body: {
      //   base_imponible: 500, // Monto de prueba
      //   iva_a_declarar: 80, // Monto de prueba
      // },
      enabled: !!id_doc,
    },
  );

  // Monitoreo de resultados en consola
  useEffect(() => {
    if (resDebito) {
      console.log("🚀 Resultado POST IVA Débito:", resDebito);
    }
    if (resCredito) {
      console.log("🚀 Resultado POST IVA Crédito:", resCredito);
    }
  }, [resDebito, resCredito]);

  const secciones = useMemo(() => {
    const corrientes = data?.activos?.activos_corrientes;
    const isrlList = Array.isArray(corrientes?.isrl) ? corrientes.isrl : [];

    return {
      isrl_retencion: isrlList.filter((i) => i.nombre?.includes("RETEN")) || [],
      isrl_anticipo:
        isrlList.filter((i) => i.nombre?.includes("ANTICIP")) || [],
      iva_debito: Array.isArray(corrientes?.iva_debito)
        ? corrientes.iva_debito
        : [],
      iva_credito: Array.isArray(corrientes?.iva_credito)
        ? corrientes.iva_credito
        : [],
    };
  }, [data]);

  const moneyColumns = [
    { header: "CONCEPTO", key: "nombre", align: "left" as const },
    {
      header: "MONTO ($)",
      key: "monto",
      align: "right" as const,
      render: (item: any) => (
        <div className="font-bold text-gray-700">
          ${" "}
          {Number(item.monto || item.iva_a_declarar).toLocaleString(undefined, {
            minimumFractionDigits: 2,
          })}
        </div>
      ),
    },
  ];

  const ivaColumns = [
    { header: "BASE IMPONIBLE", key: "base_imponible", align: "left" as const },
    ...moneyColumns.slice(1),
  ];

  return (
    <DashboardLayout>
      <div className="flex-1 p-8 md:p-12 overflow-y-auto animate-in fade-in duration-500">
        <PageHeader
          title="Impuestos / Activos Corrientes"
          pharmacyName={selectedPharmacy?.name}
        >
          <button
            onClick={() => setIsAdding(true)}
            disabled={!selectedPharmacy}
            className="bg-[#0061FF] text-white hover:bg-blue-700 rounded-2xl px-8 py-4 font-bold text-sm flex items-center gap-3 shadow-lg active:scale-95 disabled:opacity-50 transition-all"
          >
            <RiAddLine size={20} />
            Registrar ISLR
          </button>
        </PageHeader>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {isLoading ? (
            <div className="col-span-full text-center p-20 text-blue-500 font-bold animate-pulse">
              Cargando datos...
            </div>
          ) : (
            <>
              {/* Sección ISRL */}
              <SeccionTabla
                title="ISLR Retenido"
                data={secciones.isrl_retencion}
                columns={moneyColumns}
              />
              <SeccionTabla
                title="ISLR Anticipo"
                data={secciones.isrl_anticipo}
                columns={moneyColumns}
              />

              {/* Sección IVA */}
              <SeccionTabla
                title="IVA Débito (Ventas)"
                data={secciones.iva_debito}
                columns={ivaColumns}
              />
              <SeccionTabla
                title="IVA Crédito (Compras)"
                data={secciones.iva_credito}
                columns={ivaColumns}
              />
            </>
          )}
        </div>
      </div>

      <RegistrarActivoCorrienteModal
        isOpen={isAdding}
        onClose={() => setIsAdding(false)}
      />
    </DashboardLayout>
  );
}

function SeccionTabla({ title, data, columns }: any) {
  return (
    <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 space-y-4">
      <h3 className="text-blue-600 font-black text-xs uppercase tracking-widest flex items-center gap-2">
        <span className="w-2 h-2 bg-blue-500 rounded-full" /> {title}
      </h3>
      <DataTable
        data={data}
        columns={columns}
        loading={false}
        emptyTitle={`Sin registros de ${title}`}
      />
    </div>
  );
}
