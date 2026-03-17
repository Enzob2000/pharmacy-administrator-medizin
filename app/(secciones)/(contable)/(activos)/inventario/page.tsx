"use client";

import { useState, useMemo, useEffect } from "react";
import DashboardLayout from "@/components/ui/layout/layout";
import { DataTable } from "@/components/shared/dataTable/dataTable";
import {
  ReporteFinanciero,
  ItemFinanciero,
} from "@/features/contable/types/activos.constans";
import { RiAddLine } from "react-icons/ri";
import { usePharmacyStore } from "@/store/usePharmaciesStore";
import { useAccountant } from "@/features/contable/hooks/useAccountant";
import { PageHeader } from "@/components/shared/layout/PageHeader";
import RegistrarInventarioModal from "@/features/contable/activos/components/inventario/RegistrarInventarioModal";

// const TABS = ["MEDICAMENTOS", "MATERIAL MÉDICO", "MICELANIOS"];
const TABS = ["MEDICAMENTOS"];

export default function InventarioPage() {
  const [activeTab, setActiveTab] = useState("MEDICAMENTOS");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const selectedPharmacy = usePharmacyStore((s) => s.selectedPharmacy);

  const date = new Date();
  const periodo = `${date.getFullYear()}_${String(date.getMonth() + 1).padStart(2, "0")}`;

  const cleanId = selectedPharmacy?.id?.split(":")[1] || selectedPharmacy?.id;
  const id_doc = cleanId ? `${cleanId}_${periodo}` : "";

  // 2. New Unified Hook
  const { useMovements } = useAccountant(id_doc);

  const { data: movements = [], isLoading } = useMovements(
    "Activo",
    "Inventario",
  );

  // 3. Mapeo de datos para la tabla
  const tableData = useMemo(() => {
    return (movements || [])
      .filter((m) => m.concepto.startsWith(activeTab))
      .map((m) => ({
        ...m,
        // Adaptamos el concepto para mostrar solo la categoría ingresada
        categoria: m.concepto.split(" - ")[1] || m.concepto,
        cantidad: m.monto,
      }));
  }, [movements, activeTab]);

  const COLUMNS = [
    {
      header: "CATEGORÍAS DE INVENTARIO",
      key: "categoria",
      align: "left" as const,
      headerClassName:
        "text-left px-10 text-[10px] font-black text-white uppercase tracking-widest w-[60%]",
      className: "text-left px-10 py-6 w-[60%]",
      render: (item: any) => (
        <span className="font-bold text-gray-800 text-xs uppercase">
          {item.categoria}
        </span>
      ),
    },
    {
      header: "CANTIDAD TOTAL",
      key: "cantidad",
      align: "right" as const,
      headerClassName:
        "text-right px-10 text-[10px] font-black text-white uppercase tracking-widest w-[40%]",
      className: "text-right px-10 py-6 w-[40%]",
      render: (item: any) => (
        <span className="font-black text-gray-800 text-sm">
          {item.cantidad?.toLocaleString()}
        </span>
      ),
    },
  ];

  // Eliminamos el useEffect que hacía el POST automático legacy

  return (
    <DashboardLayout>
      <div className="p-8 space-y-8">
        <PageHeader title="Inventario" pharmacyName={selectedPharmacy?.name}>
          <button
            onClick={() => setIsModalOpen(true)}
            disabled={!selectedPharmacy}
            className="bg-[#0061FF] text-white rounded-2xl px-10 py-4 font-bold flex items-center gap-3 shadow-xl active:scale-95"
          >
            <RiAddLine
              className="group-hover:rotate-90 transition-transform duration-300"
              size={22}
            />
            Agregar a {activeTab}
          </button>
        </PageHeader>

        {/* Tabs */}
        <div className="flex bg-[#F0F2F5] p-1 rounded-xl w-full gap-1">
          {TABS.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`flex-1 py-2.5 px-4 rounded-lg text-xs font-bold transition-all ${
                activeTab === tab
                  ? "bg-[#0061FF] text-white shadow-md"
                  : "text-gray-400 hover:text-gray-600 hover:bg-gray-200/50"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="bg-white rounded-[2.5rem] shadow-2xl shadow-blue-900/5 border border-gray-100 overflow-hidden relative">
          <DataTable
            data={tableData}
            columns={COLUMNS}
            loading={isLoading}
            emptyTitle={`No hay items en ${activeTab}`}
          />
        </div>
      </div>

      <RegistrarInventarioModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        activeTab={activeTab}
      />
    </DashboardLayout>
  );
}
