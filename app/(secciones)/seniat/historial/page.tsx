"use client";

import { useState, useCallback } from "react";
import { DataTable } from "@/components/shared/dataTable/dataTable";
import DashboardLayout from "@/components/ui/layout/layout";
import {
  COLUMNS_SENIAT,
  FILTER_CONFIG_SENIAT,
  SeniatOrder,
} from "@/features/seniat/types/seniat.constants";
import { FilterGeneral } from "@/components/shared/dataTable/FilterGeneral";
import { RiRestartLine } from "react-icons/ri";

export default function SeniatHistorialPage() {
  const [filters, setFilters] = useState({});

  // Mock data based on the image provided
  const data: SeniatOrder[] = [
    {
      id: "00001",
      nombres: "Christine Brooks",
      direccion: "089 Kutch Green Apt. 448",
      fecha_hora: "04/09/24 - 8:00 Hrs",
      tipo_venta: "Delivery",
      status: "Completado",
    },
    {
      id: "00002",
      nombres: "Rosie Pearson",
      direccion: "979 Immanuel Ferry Suite 526",
      fecha_hora: "04/09/24 - 8:00 Hrs",
      tipo_venta: "Delivery",
      status: "Cancelado",
    },
    {
      id: "00004",
      nombres: "Gilbert Johnston",
      direccion: "758 Destiny Lake Suite 600",
      fecha_hora: "04/09/24 - 8:00 Hrs",
      tipo_venta: "Pick Up",
      status: "Completado",
    },
    {
      id: "00005",
      nombres: "Alan Cole",
      direccion: "042 Myla Throughway",
      fecha_hora: "04/09/24 - 8:00 Hrs",
      tipo_venta: "Delivery",
      status: "Completado",
    },
  ];

  const handleFilterChange = useCallback((newFilters: any) => {
    setFilters(newFilters);
  }, []);

  return (
    <DashboardLayout>
      <div className="p-4 md:p-10">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-800">
            Historial de Ordenes
          </h1>
        </div>

        <DataTable
          data={data}
          columns={COLUMNS_SENIAT}
          filterComponent={
            <FilterGeneral
              config={FILTER_CONFIG_SENIAT}
              onFilterChange={handleFilterChange}
            />
          }
          onView={(item) => console.log("Ver detalle", item)}
          actions={[
            {
              label: "Restablecer",
              icon: <RiRestartLine size={20} />,
              onClick: () => setFilters({}),
              className: "bg-red-50 text-red-600 hover:bg-red-100",
            },
          ]}
          emptyTitle="No se encontraron órdenes"
          emptyDescription="Intenta ajustar los filtros de búsqueda"
        />
      </div>
    </DashboardLayout>
  );
}
