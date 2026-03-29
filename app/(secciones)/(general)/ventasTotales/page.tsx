"use client";
import { useState, useCallback, useRef, useEffect, useMemo } from "react";
import { DataTable } from "@/components/shared/dataTable/dataTable";
import DashboardLayout from "@/components/ui/layout";
import {
  COLUMNS,
  FILTER_CONFIG,
  VentasTotales,
} from "@/features/general/ventasTotales/types/ventasTotales.constans";
import { FilterGeneral } from "@/components/shared/dataTable/FilterGeneral";
import { useApiQuery } from "@/hooks/useApi";
import { VentasStatsSummary } from "@/features/general/ventasTotales/components/VentasStatsSummary";
import { VentasDetalleExpandido } from "@/features/general/ventasTotales/components/VentasDetalleExpandido";
import { RiFilter3Line, RiUserSharedLine } from "react-icons/ri";
import { HiOutlineFilter, HiOutlineRefresh } from "react-icons/hi";
import { useAuthStore } from "@/store/useAuthStore";
import { useVentasStore } from "@/store/useVentasStore";
import { TimeRangeSelector } from "@/features/general/reportes/components/TimeRangeSelector";
import { AgentReportSummary } from "@/features/general/reportes/components/AgentReportSummary";
import {
  TimeRangeOption,
  getDateRangeFromOption,
} from "@/features/general/reportes/utils/dateFilters";
import { ReporteCierres } from "@/features/general/reportes/types/reportes.constants";

export default function VentasTotalesPage() {
  const { profile } = useAuthStore();
  const { ventasGlobales, setVentasGlobales } = useVentasStore();
  const resetFiltersRef = useRef<(() => void) | null>(null);

  // 1. Estados de filtros generales para la tabla principal
  const [tempFilters, setTempFilters] = useState<any>({});
  const [appliedFilters, setAppliedFilters] = useState<any>({
    date: { start: "", end: "" },
    id_group: profile?.id_group,
  });

  // 2. Estado para el reporte por agentes
  const [agentTimeRange, setAgentTimeRange] = useState<TimeRangeOption>("hoy");

  // Sincronizar grupo inicial cuando cargue el perfil
  useEffect(() => {
    if (profile?.id_group && !appliedFilters.id_group) {
      setAppliedFilters((prev: any) => ({
        ...prev,
        id_group: profile.id_group,
      }));
    }
  }, [profile?.id_group, appliedFilters.id_group]);

  const queryDateRange = useMemo(() => {
    const start = appliedFilters?.date?.start;
    const end = appliedFilters?.date?.end;

    if (!start || !end) return null;

    return {
      start: `${start}T00:00:00Z`,
      end: `${end}T23:59:59Z`,
    };
  }, [appliedFilters?.date?.start, appliedFilters?.date?.end]);

  const salesQueryBody = useMemo(() => {
    const body: Record<string, any> = {
      id_group: profile?.id_group,
    };

    if (queryDateRange) {
      body.date = queryDateRange;
    }

    if (appliedFilters?.type_sale) {
      body.type_sale = appliedFilters.type_sale;
    }

    return body;
  }, [profile?.id_group, queryDateRange, appliedFilters?.type_sale]);

  // 3. Query principal: POST /admin/Orders/SearchOrdersPharmacy
  const { data, isLoading, error } = useApiQuery<VentasTotales[]>(
    [
      "ventasTotales",
      profile?.id_group,
      queryDateRange?.start,
      queryDateRange?.end,
      appliedFilters?.type_sale,
    ],
    "/admin/Orders/SearchOrdersPharmacy",
    {
      method: "POST",
      body: salesQueryBody,
      enabled: !!profile?.id_group,
    },
  );

  // 4. Query para el reporte por agentes: POST /admin/Orders/reportagent
  const agentDateRange = useMemo(
    () => getDateRangeFromOption(agentTimeRange),
    [agentTimeRange],
  );

  const { data: agentReports = [], isLoading: isLoadingAgents } = useApiQuery<
    ReporteCierres[]
  >(
    ["reporteAgentes", profile?.id_group, agentTimeRange],
    "/admin/Orders/reportagent",
    {
      method: "POST",
      body: {
        id_group: profile?.id_group,
        date: agentDateRange,
      },
      enabled: !!profile?.id_group,
    },
  );

  // 5. Query adicional para obtener el rate actual de las órdenes
  const { data: rawOrders = [] } = useApiQuery<any[]>(
    ["ordenes-rate", profile?.id_group],
    "/admin/Orders/SearchOrders",
    {
      params: { id_group: profile?.id_group },
      enabled: !!profile?.id_group,
    },
  );

  const currentRate = useMemo(() => {
    return rawOrders.find((o) => o.rate)?.rate || 1;
  }, [rawOrders]);

  useEffect(() => {
    if (data && profile?.id_group) {
      setVentasGlobales(data);
    }
  }, [data, profile?.id_group, setVentasGlobales]);

  // Console log para desarrollo
  // console.log("Rate detectado:", currentRate);

  // Handlers de filtrado
  const handleTempFilterChange = useCallback((newFilters: any) => {
    setTempFilters(newFilters);
  }, []);

  const handleApplyFilters = () => {
    setAppliedFilters({
      ...tempFilters,
      id_group: profile?.id_group,
    });
  };

  const handleReset = () => {
    resetFiltersRef.current?.();
    const initial = { date: { start: "", end: "" }, type_sale: "" };
    setTempFilters(initial);
    setAppliedFilters({ ...initial, id_group: profile?.id_group });
  };

  const displayData = ventasGlobales;

  // Totales calculados
  const totalSalesUSD = displayData.reduce(
    (sum, item) => sum + (item.total_orders || 0),
    0,
  );
  const totalSalesBS = totalSalesUSD * currentRate;

  const totalOrdersCount = displayData.reduce(
    (sum, item) =>
      sum +
      (item.categories?.reduce((catSum, cat) => catSum + cat.count, 0) || 0),
    0,
  );

  const dynamicColumns = useMemo(
    () => [
      { header: "Nombre de la Farmacia", key: "name_pharmacy" },
      {
        header: "Por Categorías",
        key: "categories",
        render: (item: VentasTotales) => (
          <span className="text-gray-600 font-medium">
            {item.categories?.length || 0}
          </span>
        ),
      },
      {
        header: "Ventas Totales",
        key: "total_orders",
        render: (item: VentasTotales) => (
          <div className="flex flex-col">
            <span className="font-bold text-blue-600 leading-none">
              ${(item.total_orders || 0).toFixed(2)} USD
            </span>
            <span className="text-[10px] text-gray-400 font-bold mt-1">
              (
              {((item.total_orders || 0) * currentRate).toLocaleString(
                "de-DE",
                {
                  minimumFractionDigits: 2,
                },
              )}{" "}
              BS)
            </span>
          </div>
        ),
      },
    ],
    [currentRate],
  );

  return (
    <DashboardLayout>
      <div className="p-4 md:p-10 flex flex-col gap-6 bg-[#f8fafc]">
        <header className="flex flex-col gap-1">
          <h1 className="text-3xl font-black text-slate-800 tracking-tight">
            Estadísticas y Ventas
          </h1>
          <p className="text-sm font-bold text-gray-400">
            Monitorea el rendimiento de tus farmacias y agentes en tiempo real
          </p>
        </header>

        {/* Resumen General */}
        <VentasStatsSummary
          totalSalesBS={totalSalesBS}
          totalSalesUSD={totalSalesUSD}
          totalOrders={totalOrdersCount}
        />
        <div className="text-[10px] font-bold text-gray-400 -mt-4 px-4">
          Tasa detectada:{" "}
          <span className="text-blue-600">{currentRate.toFixed(2)} BS/USD</span>
        </div>

        {/* Reporte por Agentes */}
        <section className="flex flex-col gap-4">
          <div className="flex items-center justify-between px-2">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
                <RiUserSharedLine size={20} />
              </div>
              <div>
                <h2 className="text-lg font-black text-gray-800">
                  Cierres por Agente
                </h2>
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-tighter">
                  Resumen de conciliación por vendedor
                </p>
              </div>
            </div>
            <TimeRangeSelector
              value={agentTimeRange}
              onChange={setAgentTimeRange}
            />
          </div>

          <AgentReportSummary data={agentReports} isLoading={isLoadingAgents} />
        </section>

        {/* Sección de Filtros */}
        <div className="bg-white p-6 rounded-[2rem] shadow-sm border border-gray-100">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
              <RiFilter3Line size={20} />
            </div>
            <h2 className="text-lg font-black text-gray-800">
              Filtros de Farmacias
            </h2>
          </div>

          <div className="flex flex-wrap items-end gap-4">
            <FilterGeneral
              config={FILTER_CONFIG}
              onFilterChange={handleTempFilterChange}
              onResetRef={(fn) => {
                resetFiltersRef.current = fn;
              }}
            />

            <div className="flex gap-3 mb-1">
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

        <div className="mt-4">
          <h2 className="text-xl font-bold text-gray-800 mb-6 px-1">
            Detalle por Farmacia
          </h2>
          <DataTable
            data={displayData}
            loading={isLoading}
            error={error}
            columns={dynamicColumns}
            itemsPerPage={10}
            expandableRowRender={(item: VentasTotales) => (
              <div className="p-6 bg-gray-50/50 rounded-2xl mx-4 mb-4 border-l-4 border-blue-500">
                <h4 className="text-sm font-bold text-gray-800 mb-4 uppercase tracking-wider">
                  Desglose por Categorías
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {item.categories?.map((cat, idx) => (
                    <div
                      key={idx}
                      className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex justify-between items-center"
                    >
                      <div className="flex flex-col">
                        <span className="text-[10px] font-black text-blue-500 uppercase tracking-tighter">
                          Categoría
                        </span>
                        <span className="text-sm font-bold text-gray-700">
                          {cat.category}
                        </span>
                      </div>
                      <div className="text-right">
                        <span className="text-[10px] font-black text-gray-400 block uppercase">
                          Ventas
                        </span>
                        <span className="text-sm font-black text-gray-800">
                          ${cat.total.toFixed(2)} USD
                        </span>
                        <span className="text-[10px] text-blue-500 font-bold block">
                          (
                          {(cat.total * currentRate).toLocaleString("de-DE", {
                            minimumFractionDigits: 2,
                          })}{" "}
                          BS)
                        </span>
                        <span className="text-[10px] text-gray-400 block">
                          {cat.count} órdenes
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
                {(!item.categories || item.categories.length === 0) && (
                  <p className="text-xs text-gray-400 italic">
                    No hay categorías registradas para esta farmacia.
                  </p>
                )}
              </div>
            )}
            emptyTitle="No se encontraron datos de ventas"
            emptyDescription="Prueba ajustando el rango de fechas"
          />
        </div>
      </div>
    </DashboardLayout>
  );
}
