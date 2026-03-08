"use client";

import { useState } from "react";
import DashboardLayout from "@/components/ui/layout/layout";
import { DataTable } from "@/components/shared/dataTable/dataTable";
import RegistrarRetencionModal from "@/features/contable/pasivos/components/retenciones/CrearRetencionModal";
import { usePharmacyStore } from "@/store/usePharmaciesStore";

const MOCK_DATA = [
  { id: "1", nombre: "IVSS", monto: 1200 },
  { id: "2", nombre: "FAOV", monto: 2500 },
  { id: "3", nombre: "INCES", monto: 7000 },
  { id: "4", nombre: "CAJA DE AHORRO", monto: 1200 },
];

export default function RetencionesPage() {
  const [isAdding, setIsAdding] = useState(false);
  const selectedPharmacy = usePharmacyStore((s) => s.selectedPharmacy);

  const totalMonto = MOCK_DATA.reduce((sum, item) => sum + item.monto, 0);

  const columns = [
    { header: "NOMBRE", key: "nombre" },
    {
      header: "MONTO",
      key: "monto",
      render: (item: any) => (
        <div className="text-right font-black text-blue-900">
          $ {item.monto.toLocaleString(undefined, { minimumFractionDigits: 2 })}
        </div>
      ),
    },
  ];

  const renderFooter = () => (
    <div className="flex justify-between items-center px-8 py-5 bg-[#0061FF] text-white font-bold text-lg">
      <span className="text-xs uppercase opacity-80 tracking-widest">
        Total Retenciones
      </span>
      <span>
        $ {totalMonto.toLocaleString(undefined, { minimumFractionDigits: 2 })}
      </span>
    </div>
  );

  return (
    <DashboardLayout>
      <div className="p-8 animate-in fade-in duration-500">
        <div className="flex justify-between items-end mb-8">
          <div className="animate-in slide-in-from-left duration-500">
            <h2 className="text-3xl font-black text-gray-800 tracking-tight">
              Retenciones
            </h2>
            <p className="text-sm font-medium text-blue-500 uppercase tracking-widest flex items-center gap-2">
              <span className="opacity-70">Farmacia:</span>{" "}
              {selectedPharmacy?.name || "Sin farmacia seleccionada"}
            </p>
          </div>
          <button
            onClick={() => setIsAdding(true)}
            disabled={!selectedPharmacy}
            className="bg-[#0061FF] text-white hover:bg-blue-700 rounded-2xl px-8 py-3 font-bold text-sm flex items-center gap-2 shadow-lg active:scale-95 transition-all disabled:opacity-50"
          >
            + Nueva Retención
          </button>
        </div>

        <div className="max-w-2xl bg-white rounded-3xl shadow-2xl shadow-blue-900/5 border border-gray-50 overflow-hidden relative">
          <DataTable
            data={MOCK_DATA}
            columns={columns}
            renderFooter={renderFooter}
            loading={false}
            actions={[]}
          />
        </div>
      </div>

      <RegistrarRetencionModal
        isOpen={isAdding}
        onClose={() => setIsAdding(false)}
      />
    </DashboardLayout>
  );
}
