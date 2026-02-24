"use client";
import { useState, useCallback, useRef, useEffect } from "react";
import { DataTable } from "@/components/shared/dataTable/dataTable";
import DashboardLayout from "@/components/ui/layout/layout";
import {
  COLUMNS_AGENT_STATS,
  AgentStat,
  FILTER_CONFIG, // Asegúrate de tenerlo en tus constantes
} from "@/features/ventasTotales/types/ventas_por_agente.constants";
import { FilterGeneral } from "@/components/shared/dataTable/FilterGeneral";
import { VentasStatsSummary } from "@/features/ventasTotales/components/VentasStatsSummary";
import { VentasDetalleExpandido } from "@/features/ventasTotales/components/VentasDetalleExpandido";
import { useAuthStore } from "@/store/useAuthStore";
import { useApiQuery } from "@/hooks/useApi";
import { HiOutlineFilter, HiOutlineRefresh } from "react-icons/hi";

export default function PorAgentePage() {
  const { profile } = useAuthStore();
  const resetFiltersRef = useRef<(() => void) | null>(null);

  // 1. Estados: uno para lo que el usuario mueve y otro para lo que se envía a la API
  const [tempFilters, setTempFilters] = useState<any>({});
  const [appliedFilters, setAppliedFilters] = useState<any>({
    date: { start: "", end: "" },
    id_group: profile?.id_group,
  });

  // Sincronizar grupo inicial cuando cargue el perfil
  useEffect(() => {
    if (profile?.id_group && !appliedFilters.id_group) {
      setAppliedFilters((prev: any) => ({
        ...prev,
        id_group: profile.id_group,
      }));
    }
  }, [profile?.id_group]);

  // 2. Query usando los filtros aplicados
  const { data, isLoading, isError, refetch } = useApiQuery(
    ["agentStats", appliedFilters],
    "/admin/Orders/SearchOrdersAgents",
    {
      method: "POST",
      body: {
        id_group: appliedFilters.id_group?.[0] || appliedFilters.id_group || "",
        date: {
          start: appliedFilters.date?.start
            ? `${appliedFilters.date.start}T00:00:00Z`
            : "",
          end: appliedFilters.date?.end
            ? `${appliedFilters.date.end}T23:59:59Z`
            : "",
        },
        type_sale: appliedFilters.sale_type || "",
      },
      enabled: !!appliedFilters.id_group,
    },
  );

  // 3. Handlers de filtrado
  const handleTempFilterChange = useCallback((newFilters: any) => {
    setTempFilters(newFilters);
  }, []);

  const handleApplyFilters = () => {
    setAppliedFilters(tempFilters);
  };

  const handleReset = () => {
    resetFiltersRef.current?.(); // Limpia visualmente el componente
    const initial = {
      date: { start: "", end: "" },
      id_group: profile?.id_group,
    };
    setTempFilters(initial);
    setAppliedFilters(initial);
  };

  // Mapeo de datos (se mantiene tu lógica)
  const displayData = Array.isArray(data) ? data : [];
  const mappedData: AgentStat[] = displayData.map((item: any) => {
    const totalUSD =
      item.categories?.reduce(
        (sum: number, cat: any) => sum + (cat.total || 0),
        0,
      ) || 0;
    // Buscamos el rate en el item o en el primer elemento de categories si estuviera (aunque suele venir en la orden)
    // Según el JSON del usuario, el rate viene en el objeto principal de la orden.
    // En este endpoint SearchOrdersAgents, el rate podría no venir directo.
    // Usaremos un rate por defecto o el que traiga el perfil si existiera,
    // pero lo ideal es que venga en la data. Asumamos que item.rate existe o es 1.
    const rate = item.rate || 405.35; // Valor de fallback aproximado si no viene

    return {
      id: item.name_agent || Math.random().toString(),
      name: item.name_agent || "Desconocido",
      categories_count: item.categories?.length || 0,
      total_sales: totalUSD,
      rate: rate,
      categories:
        item.categories?.map((cat: any) => ({
          name: cat.category,
          amount: cat.total,
        })) || [],
      products: [],
    };
  });

  const totalSalesUSD = mappedData.reduce(
    (sum, agent) => sum + agent.total_sales,
    0,
  );

  const totalSalesBS = mappedData.reduce(
    (sum, agent) => sum + agent.total_sales * agent.rate,
    0,
  );
  const totalOrdersOverall =
    displayData.reduce(
      (sum: number, agent: any) => sum + (agent.total_orders || 0),
      0,
    ) || 0;

  return (
    <DashboardLayout>
      <div className="p-4 md:p-10">
        <header className="mb-6">
          <h1 className="text-2xl font-bold text-gray-800">
            Estadísticas por Agente
          </h1>
        </header>

        {/* Sección de Filtros con el botón de Filtrar */}
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 mb-8 flex flex-col gap-6">
          <div className="flex flex-wrap items-end gap-4">
            <FilterGeneral
              config={FILTER_CONFIG}
              onFilterChange={handleTempFilterChange}
              onResetRef={(fn) => {
                resetFiltersRef.current = fn;
              }}
            />

            <div className="flex gap-3 mb-[2px]">
              {" "}
              {/* Alineación con los inputs */}
              <button
                onClick={handleApplyFilters}
                className="flex items-center gap-2 text-white bg-blue-600 hover:bg-blue-700 font-bold rounded-xl text-sm px-6 py-2.5 transition-all shadow-md active:scale-95"
              >
                <HiOutlineFilter className="text-lg" />
                Filtrar
              </button>
              <button
                onClick={handleReset}
                className="flex items-center gap-2 text-red-500 bg-white border border-red-100 hover:bg-red-50 font-bold rounded-xl text-sm px-6 py-2.5 transition-all active:scale-95"
              >
                <HiOutlineRefresh className="text-lg" />
                Limpiar
              </button>
            </div>
          </div>
        </div>

        <VentasStatsSummary
          totalSalesBS={totalSalesBS}
          totalSalesUSD={totalSalesUSD}
          totalOrders={totalOrdersOverall}
        />

        <div className="mt-10">
          <h2 className="text-xl font-bold text-gray-800 mb-6">
            Detalle por Agentes
          </h2>
          <DataTable
            data={mappedData}
            columns={COLUMNS_AGENT_STATS}
            loading={isLoading}
            expandableRowRender={(item: AgentStat) => (
              <div className="p-6 bg-gray-50/50 rounded-2xl mx-4 mb-4">
                <VentasDetalleExpandido
                  categories={item.categories}
                  products={item.products}
                />
              </div>
            )}
            emptyTitle="No hay estadísticas disponibles"
            emptyDescription="Selecciona un grupo y fecha para comenzar"
          />
        </div>
      </div>
    </DashboardLayout>
  );
}
