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
import { useApiMutation, useApiQuery } from "@/hooks/useApi";
import RegistrarInventarioModal from "@/features/contable/activos/components/inventario/RegistrarInventarioModal";
import { PageHeader } from "@/components/shared/layout/PageHeader";

// const TABS = ["MEDICAMENTOS", "MATERIAL MÉDICO", "MICELANIOS"];
const TABS = ["MEDICAMENTOS"];

export default function InventarioPage() {
  const [activeTab, setActiveTab] = useState("MEDICAMENTOS");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const selectedPharmacy = usePharmacyStore((s) => s.selectedPharmacy);

  // 1. Generar ID de documento (ID_YYYY_MM)
  const date = new Date();
  const periodo = `${date.getFullYear()}_${String(date.getMonth() + 1).padStart(2, "0")}`;
  const id_doc = selectedPharmacy?.id
    ? `${selectedPharmacy.id}_${periodo}`
    : null;

  // 2. Carga de datos real desde el API
  const { data, isLoading } = useApiQuery<ReporteFinanciero>(
    ["inventario-mensual", id_doc],
    `/admin/reportes/${id_doc}`,
    { enabled: !!id_doc },
  );

  // 3. Mapeo de datos según el Tab (ajustar según la estructura de tu JSON de respuesta)
  const tableData = useMemo(() => {
    if (!data?.activos?.inventario) return [];
    if (activeTab === "MEDICAMENTOS")
      return data?.activos?.inventario?.medicamentos || [];
    if (activeTab === "MATERIAL MÉDICO")
      return data?.activos?.inventario?.material_medico || [];
    if (activeTab === "MICELANIOS")
      return data?.activos?.inventario?.miscelaneos || [];
    return [];
  }, [data, activeTab]);

  const COLUMNS = [
    { header: "CATEGORÍAS", key: "categoria", align: "left" as const },
    {
      header: "CANTIDAD",
      key: "cantidad",
      align: "right" as const,
      render: (item: any) => (
        <span className="font-bold text-gray-600">{item.cantidad}</span>
      ),
    },
  ];

  const { mutate: registrarMedicamentoPost } = useApiMutation("post", "");

  useEffect(() => {
    if (activeTab === "MEDICAMENTOS" && selectedPharmacy?.id) {
      const url = `/admin/reportes/${id_doc}/activos/inventario/medicamento`;

      const payload = {
        id_farmacia: selectedPharmacy.id,
        periodo: periodo,
        tipo: "MEDICAMENTOS",
      };

      console.log("🚀 Disparando POST automático para:", activeTab);

      registrarMedicamentoPost(
        {
          url: url,
          body: payload,
        },
        {
          onSuccess: (res) => {
            console.log("Respuesta del POST (Medicamentos):", res);
            // Opcional: Invalida queries si necesitas que la tabla se refresque
            // queryClient.invalidateQueries({ queryKey: ["inventario-mensual"] });
          },
          onError: (err: any) => {
            console.error("rror en POST automático:", err);
          },
        },
      );
    }
  }, [activeTab, selectedPharmacy?.id, registrarMedicamentoPost, periodo]);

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
              size={20}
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

        <div className="max-w-6xl">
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
