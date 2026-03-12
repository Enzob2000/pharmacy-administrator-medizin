"use client";

import { useState, useMemo } from "react";
import { DataTable } from "@/components/shared/dataTable/dataTable";
import DashboardLayout from "@/components/ui/layout/layout";
import { usePharmacyStore } from "@/store/usePharmaciesStore";
import { useApiQuery } from "@/hooks/useApi";
import { ReporteFinanciero } from "@/features/contable/types/activos.constans";
import { RegistrarBancoModal } from "@/features/contable/activos/components/bancos/RegistarBancoModal";
import { RiAddLine } from "react-icons/ri";
import { PageHeader } from "@/components/shared/layout/PageHeader";
import { usePermissions } from "@/hooks/usePermissions";

const COLUMNS = [
  { header: "Bancos", key: "entidad" }, // Ajustado a las llaves del JSON
  { header: "Numeros de Cuentas", key: "numero_cuenta" },
  { header: "RIF", key: "rif" },
];

export default function BancosPage() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const selectedPharmacy = usePharmacyStore((s) => s.selectedPharmacy);
  const { canCreateInAccounting } = usePermissions();

  // Periodo dinámico
  const date = new Date();
  const periodoActual = `${date.getFullYear()}_${String(date.getMonth() + 1).padStart(2, "0")}`;
  const id_doc = selectedPharmacy?.id;

  // 2. Llamada al API (Abarca todo el JSON)
  const { data, isLoading, error, refetch } = useApiQuery<ReporteFinanciero>(
    ["reporte-mensual", id_doc, periodoActual],
    `/admin/reportes/${id_doc}_${periodoActual}`,
  );

  // Extraer el array de bancos
  const bancos = useMemo(() => {
    return data?.activos?.bancos || [];
  }, [data]);

  return (
    <DashboardLayout>
      <div className="p-8 md:p-12 animate-in fade-in duration-500">
        <PageHeader
          title="Cuentas Bancarias"
          pharmacyName={selectedPharmacy?.name}
        >
          {canCreateInAccounting && (
            <button
              onClick={() => setIsModalOpen(true)}
              disabled={!selectedPharmacy}
              className="bg-[#0061FF] text-white rounded-2xl px-10 py-4 font-bold flex items-center gap-3 shadow-xl active:scale-95"
            >
              <RiAddLine
                className="group-hover:rotate-90 transition-transform duration-300"
                size={22}
              />
              Agregar Banco
            </button>
          )}
        </PageHeader>

        {!selectedPharmacy ? (
          <div className="bg-white rounded-[3rem] p-20 flex flex-col items-center justify-center border-2 border-dashed border-gray-100 italic text-gray-400">
            Seleccione una farmacia para ver las cuentas bancarias
          </div>
        ) : (
          <div className="max-w-6xl bg-white rounded-[3rem] shadow-[0_40px_100px_rgba(0,0,0,0.04)] border border-gray-100/50 overflow-hidden backdrop-blur-sm">
            <DataTable
              data={bancos}
              columns={COLUMNS}
              loading={isLoading}
              searchLabel="Buscar banco o cuenta..."
              emptyTitle="No hay bancos registrados"
              emptyDescription="Agregue las cuentas bancarias de la farmacia para este periodo."
            />
          </div>
        )}
      </div>

      <RegistrarBancoModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </DashboardLayout>
  );
}
