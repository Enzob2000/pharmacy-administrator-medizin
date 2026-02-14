"use client";
import { useState, useCallback } from "react";
import { DataTable } from "@/components/shared/dataTable/dataTable";
import DashboardLayout from "@/components/ui/layout/layout";
import {
  COLUMNS_AGENT_STATS,
  FILTER_CONFIG_AGENT_STATS,
  AgentStat,
} from "@/features/ventasTotales/types/ventas_por_agente.constants";
import { FilterGeneral } from "@/components/shared/dataTable/FilterGeneral";
import { VentasStatsSummary } from "@/features/ventasTotales/components/VentasStatsSummary";
import { VentasDetalleExpandido } from "@/features/ventasTotales/components/VentasDetalleExpandido";
import { useApiQuery } from "@/hooks/useApi";

export default function PorAgentePage() {
  const [filters, setFilters] = useState({});

  // Mock data to demonstrate the UI based on image
  const mockData: AgentStat[] = [
    {
      id: "1",
      name: "FERNANDO RODRIGUEZ",
      categories_count: 5,
      total_sales: 14700,
      categories: [
        { name: "Medicina General", amount: 5000 },
        { name: "Antibióticos", amount: 4700 },
        { name: "Cuidado Personal", amount: 5000 },
      ],
      products: [
        { name: "Ibuprofeno 400mg", amount: 2000 },
        { name: "Amoxicilina 500mg", amount: 2700 },
      ],
    },
    {
      id: "2",
      name: "CARLOS RODRIGUEZ",
      categories_count: 5,
      total_sales: 14700,
      categories: [{ name: "Vitaminas", amount: 14700 }],
      products: [{ name: "Centrum", amount: 14700 }],
    },
    {
      id: "3",
      name: "LUIS PEREZ",
      categories_count: 5,
      total_sales: 14700,
      categories: [],
      products: [],
    },
    {
      id: "4",
      name: "MARIA ESTABA",
      categories_count: 5,
      total_sales: 14700,
      categories: [],
      products: [],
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
            Estadísticas por Agente
          </h1>
        </div>

        {/* Componente de Filtros */}
        <div className="mb-8">
          <FilterGeneral
            config={FILTER_CONFIG_AGENT_STATS}
            onFilterChange={handleFilterChange}
          />
        </div>

        {/* Cards de Totales */}
        <VentasStatsSummary />

        {/* Tabla de Estadísticas */}
        <div className="mt-10">
          <h2 className="text-xl font-bold text-gray-800 mb-6">
            Estadísticas por Agente
          </h2>
          <DataTable
            data={mockData}
            columns={COLUMNS_AGENT_STATS}
            itemsPerPage={10}
            expandableRowRender={(item: AgentStat) => (
              <div className="p-6 bg-gray-50/50 rounded-2xl mx-4 mb-4">
                <VentasDetalleExpandido
                  categories={item.categories}
                  products={item.products}
                />
              </div>
            )}
            emptyTitle="No se encontraron estadísticas"
            emptyDescription="Prueba ajustando el rango de fechas o los filtros"
          />
        </div>
      </div>
    </DashboardLayout>
  );
}
