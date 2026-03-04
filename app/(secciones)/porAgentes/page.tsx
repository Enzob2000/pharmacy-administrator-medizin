"use client";
import { useState, useCallback, useRef, useEffect, useMemo } from "react";
import { DataTable } from "@/components/shared/dataTable/dataTable";
import DashboardLayout from "@/components/ui/layout/layout";
import {
  COLUMNS_AGENT_STATS,
  AgentStat,
  FILTER_CONFIG,
} from "@/features/ventasTotales/types/ventas_por_agente.constants";
import { FilterGeneral } from "@/components/shared/dataTable/FilterGeneral";
import { VentasStatsSummary } from "@/features/ventasTotales/components/VentasStatsSummary";
import { VentasDetalleExpandido } from "@/features/ventasTotales/components/VentasDetalleExpandido";
import { useAuthStore } from "@/store/useAuthStore";
import { useApiQuery } from "@/hooks/useApi";
import { HiOutlineFilter, HiOutlineRefresh } from "react-icons/hi";
import { RiUserSharedLine } from "react-icons/ri";
import { TimeRangeSelector } from "@/features/reportes/components/TimeRangeSelector";
import { AgentReportSummary } from "@/features/reportes/components/AgentReportSummary";
import {
  TimeRangeOption,
  getDateRangeFromOption,
} from "@/features/reportes/utils/dateFilters";
import { ReporteCierres } from "@/features/reportes/types/reportes.constants";

export default function PorAgentePage() {
  const { profile } = useAuthStore();
  const resetFiltersRef = useRef<(() => void) | null>(null);
  const groupId = useAuthStore((state) => state.profile?.id_group);

  // 1. Estados para filtros de tabla principal
  const defaultDate = useMemo(() => {
    const d = getDateRangeFromOption("hoy");
    return { start: d.start.split("T")[0], end: d.end.split("T")[0] };
  }, []);

  const [tempFilters, setTempFilters] = useState<any>({
    date: defaultDate,
    id_group: groupId,
  });
  const [appliedFilters, setAppliedFilters] = useState<any>({
    date: defaultDate,
    id_group: groupId,
  });

  // 2. Estado para el reporte por agentes
  const [agentTimeRange, setAgentTimeRange] = useState<TimeRangeOption>("hoy");

  // Sincronizar grupo inicial cuando cargue el perfil
  useEffect(() => {
    if (groupId && !appliedFilters.id_group) {
      setAppliedFilters((prev: any) => ({
        ...prev,
        id_group: groupId,
      }));
    }
  }, [groupId]);

  // 3. Query principal usando los filtros aplicados
  const currentTargetGroupId = useMemo(() => {
    const val = appliedFilters.id_group;
    const finalId = Array.isArray(val) ? val[0] : val;
    return finalId || groupId;
  }, [appliedFilters.id_group, groupId]);

  const { data, isLoading, isError, refetch } = useApiQuery(
    ["agentStats", appliedFilters, currentTargetGroupId],
    "/admin/Orders/SearchOrdersAgents",
    {
      method: "POST",
      body: {
        id_group: currentTargetGroupId,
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
      enabled: !!currentTargetGroupId,
    },
  );

  console.log("Stats Request Body GroupID:", currentTargetGroupId);
  console.log("Stats Response Data:", data);

  // 4. Query para el reporte por agentes (Cards)
  const agentDateRange = useMemo(
    () => getDateRangeFromOption(agentTimeRange),
    [agentTimeRange],
  );

  const { data: agentReports = [], isLoading: isLoadingAgentsCard } =
    useApiQuery<ReporteCierres[]>(
      ["reporteAgentesCards", currentTargetGroupId, agentTimeRange],
      "/admin/Orders/reportagent",
      {
        method: "POST",
        body: {
          id_group: currentTargetGroupId,
          date: agentDateRange,
        },
        enabled: !!currentTargetGroupId,
      },
    );

  console.log(JSON.stringify(agentReports, null, 2));

  // 5. Handlers de filtrado
  const handleTempFilterChange = useCallback((newFilters: any) => {
    setTempFilters(newFilters);
  }, []);

  const handleApplyFilters = () => {
    setAppliedFilters(tempFilters);
  };

  const handleReset = () => {
    resetFiltersRef.current?.();
    const initial = {
      date: { start: "", end: "" },
      id_group: groupId,
    };
    setTempFilters(initial);
    setAppliedFilters(initial);
  };

  // Mapeo de datos para la tabla con FILTRO ESTRICTO por Grupo
  const displayData = Array.isArray(data) ? data : [];
  const mappedData: AgentStat[] = displayData
    .filter((item: any) => {
      // Si el backend devuelve algo que no coincide con el grupo solicitado, lo ignoramos
      const itemGroupId =
        item.id_group || item.groupId || item.id_pharmacy_group;
      if (
        itemGroupId &&
        currentTargetGroupId &&
        itemGroupId !== currentTargetGroupId
      ) {
        console.warn(
          `Leaked agent data from group ${itemGroupId} filtered out. Target was ${currentTargetGroupId}`,
        );
        return false;
      }
      return true;
    })
    .map((item: any) => {
      const totalUSD =
        item.categories?.reduce(
          (sum: number, cat: any) => sum + (cat.total || 0),
          0,
        ) || 0;

      return {
        id: item.name_agent || Math.random().toString(),
        name: item.name_agent || "Desconocido",
        categories_count: item.categories?.length || 0,
        total_sales: totalUSD,
        rate: 1, // Enfocado en USD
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

  const totalOrdersOverall =
    displayData.reduce(
      (sum: number, agent: any) => sum + (agent.total_orders || 0),
      0,
    ) || 0;

  return (
    <DashboardLayout>
      <div className="p-4 md:p-10 flex flex-col gap-6">
        <header className="mb-2">
          <h1 className="text-3xl font-black text-gray-800 tracking-tight">
            Estadísticas por Agente
          </h1>
          <p className="text-sm font-bold text-gray-400">
            Analiza el desempeño de ventas y cierres por cada vendedor
          </p>
        </header>

        {/* Resumen de Ventas (Solo USD) */}
        <VentasStatsSummary
          totalSalesUSD={totalSalesUSD}
          totalOrders={totalOrdersOverall}
        />

        {/* Sección de Cards por Agente */}
        <section className="flex flex-col gap-6 mt-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 px-2">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
                <RiUserSharedLine size={20} />
              </div>
              <div>
                <h2 className="text-lg font-black text-gray-800">
                  Cierres por Agente
                </h2>
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-tighter">
                  Resumen de conciliación en tiempo real ($)
                </p>
              </div>
            </div>

            {/* El selector se moverá a la derecha en pantallas medianas */}
            <div className="w-full md:w-auto">
              <TimeRangeSelector
                value={agentTimeRange}
                onChange={setAgentTimeRange}
              />
            </div>
          </div>

          <AgentReportSummary
            data={agentReports}
            isLoading={isLoadingAgentsCard}
          />
        </section>

        {/* Sección de Filtros para la Tabla */}
        <div className="bg-white p-6 rounded-[2.5rem] shadow-sm border border-gray-100 mt-6">
          <div className="flex flex-wrap items-end gap-4">
            <FilterGeneral
              config={FILTER_CONFIG}
              onFilterChange={handleTempFilterChange}
              onResetRef={(fn) => {
                resetFiltersRef.current = fn;
              }}
            />

            <div className="flex gap-3 mb-[2px]">
              <button
                onClick={handleApplyFilters}
                className="flex items-center gap-2 text-white bg-blue-600 hover:bg-blue-700 font-bold rounded-xl text-sm px-6 py-2.5 transition-all shadow-md active:scale-95"
              >
                <HiOutlineFilter className="text-lg" />
                Filtrar Tabla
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

        <div className="mt-4">
          <h2 className="text-xl font-black text-gray-800 mb-6">
            Detalle por Agentes (Tabla)
          </h2>
          <DataTable
            data={mappedData}
            columns={COLUMNS_AGENT_STATS.filter(
              (col) => !col.header.includes("BS"),
            )}
            loading={isLoading}
            expandableRowRender={(item: AgentStat) => (
              <div className="p-6 bg-gray-50/50 rounded-2xl mx-4 mb-4 border-l-4 border-blue-500">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                  <div className="lg:col-span-2">
                    <VentasDetalleExpandido
                      categories={item.categories}
                      products={item.products}
                    />
                  </div>
                </div>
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
