"use client";
import { useState, useCallback, useEffect } from "react";
import { DataTable } from "@/components/shared/dataTable/dataTable";
import DashboardLayout from "@/components/ui/layout/layout";
import {
  COLUMNS_AGENT_STATS,
  AgentStat,
} from "@/features/ventasTotales/types/ventas_por_agente.constants";
import { VentasStatsSummary } from "@/features/ventasTotales/components/VentasStatsSummary";
import { VentasDetalleExpandido } from "@/features/ventasTotales/components/VentasDetalleExpandido";
import { useAuthStore } from "@/store/useAuthStore";
import { useApiQuery } from "@/hooks/useApi";
import { HiOutlineFilter, HiOutlineRefresh } from "react-icons/hi";

// Mock data for visualization when the API is empty
const MOCK_AGENT_DATA = [
  {
    name_agent: "FERNANDO RODRIGUEZ",
    total_orders: 25,
    categories: [
      { category: "FARMACIA Y SALUD", count: 5, total: 3700 },
      { category: "BELLEZA", count: 3, total: 5200 },
      { category: "CUIDADO PERSONAL", count: 2, total: 1800 },
      { category: "ALIMENTOS Y BEBIDAS", count: 4, total: 1300 },
      { category: "BEBÉ", count: 1, total: 2700 },
    ],
  },
  {
    name_agent: "CARLOS RODRIGUEZ",
    total_orders: 12,
    categories: [{ category: "FARMACIA Y SALUD", count: 10, total: 14700 }],
  },
  {
    name_agent: "LUIS PEREZ",
    total_orders: 8,
    categories: [{ category: "BELLEZA", count: 8, total: 14700 }],
  },
  {
    name_agent: "MARIA ESTABA",
    total_orders: 15,
    categories: [{ category: "CUIDADO PERSONAL", count: 15, total: 14700 }],
  },
];

export default function PorAgentePage() {
  const { profile } = useAuthStore();
  const id_group = profile?.id_group;

  const [selectedDate, setSelectedDate] = useState<string>("");
  const [queryDate, setQueryDate] = useState<string>("");

  useEffect(() => {
    const today = new Date().toISOString().split("T")[0]; // YYYY-MM-DD
    setSelectedDate(today);
    setQueryDate(today);
  }, []);

  // Formato Date para API: "YYYY-MM-DDT00:00:00Z"
  const formatDateForApi = (dateString: string) => {
    if (!dateString) return "";
    return `${dateString}T00:00:00Z`;
  };

  const { data, isLoading, isError } = useApiQuery(
    ["agentStats", queryDate, id_group],
    "/admin/Orders/SearchOrdersAgents",
    {
      method: "POST",
      body: {
        id_group: id_group,
        date: formatDateForApi(queryDate),
      },
      enabled: !!queryDate && !!id_group,
    },
  );

  // Use API data if available, otherwise use mock data for visualization
  const displayData =
    Array.isArray(data) && data.length > 0 ? data : MOCK_AGENT_DATA;

  const mappedData: AgentStat[] = displayData.map((item: any) => ({
    id: item.name_agent || Math.random().toString(),
    name: item.name_agent || "Desconocido",
    categories_count: item.categories?.length || 0,
    total_sales:
      item.categories?.reduce(
        (sum: number, cat: any) => sum + (cat.total || 0),
        0,
      ) || 0,
    categories:
      item.categories?.map((cat: any) => ({
        name: cat.category,
        amount: cat.total,
      })) || [],
    products: [],
  }));

  const totalSalesOverall = mappedData.reduce(
    (sum, agent) => sum + agent.total_sales,
    0,
  );
  const totalOrdersOverall =
    displayData.reduce(
      (sum: number, agent: any) => sum + (agent.total_orders || 0),
      0,
    ) || 0;

  const handleFilter = () => {
    setQueryDate(selectedDate);
  };

  const handleClear = () => {
    const today = new Date().toISOString().split("T")[0];
    setSelectedDate(today);
    setQueryDate(today);
  };

  return (
    <DashboardLayout>
      <div className="p-4 md:p-10">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-800">
            Estadísticas por Agente
          </h1>
        </div>

        {/* Custom Filter Section */}
        <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 mb-8 flex flex-wrap items-end gap-4">
          <div className="flex flex-col gap-2">
            <label className="text-sm font-bold text-gray-600 ml-1">
              Fecha
            </label>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="bg-gray-50 border border-gray-200 text-gray-800 text-sm rounded-xl focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5 outline-none transition-all"
            />
          </div>

          <div className="flex gap-3">
            <button
              onClick={handleFilter}
              className="flex items-center gap-2 text-white bg-blue-600 hover:bg-blue-700 focus:ring-4 focus:ring-blue-300 font-medium rounded-xl text-sm px-5 py-2.5 transition-all shadow-md hover:shadow-lg"
            >
              <HiOutlineFilter className="text-lg" />
              Filtrar
            </button>
            <button
              onClick={handleClear}
              className="flex items-center gap-2 text-red-500 bg-white border border-red-100 hover:bg-red-50 focus:ring-4 focus:ring-red-100 font-medium rounded-xl text-sm px-5 py-2.5 transition-all hover:border-red-200"
            >
              <HiOutlineRefresh className="text-lg" />
              Restablecer filtro
            </button>
          </div>
        </div>

        {/* Cards de Totales */}
        <VentasStatsSummary
          totalSales={totalSalesOverall}
          totalOrders={totalOrdersOverall}
        />

        {/* Tabla de Estadísticas */}
        <div className="mt-10">
          <h2 className="text-xl font-bold text-gray-800 mb-6">
            Estadísticas por Farmacia
          </h2>
          <DataTable
            data={mappedData}
            columns={COLUMNS_AGENT_STATS}
            itemsPerPage={10}
            loading={isLoading}
            expandableRowRender={(item: AgentStat) => (
              <div className="p-6 bg-gray-50/50 rounded-2xl mx-4 mb-4">
                <VentasDetalleExpandido
                  categories={item.categories}
                  products={item.products}
                />
              </div>
            )}
            emptyTitle={
              isError
                ? "Error al cargar datos"
                : "No se encontraron estadísticas"
            }
            emptyDescription={
              isError
                ? "Por favor intenta nuevamente más tarde"
                : "Prueba ajustando la fecha seleccionada"
            }
          />
        </div>
      </div>
    </DashboardLayout>
  );
}
